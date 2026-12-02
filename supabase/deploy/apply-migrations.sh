#!/usr/bin/env bash
# Aplica no banco as migrações de supabase/migrations que ainda não foram aplicadas.
# Antes de mudar qualquer coisa, confere se o histórico do banco bate com o repositório:
# se o banco tiver uma migração que não existe aqui, ou se faltar uma migração antiga, para.
# Cada migração entra numa transação própria junto com o registro dela no histórico.
# Uso: DATABASE_URL=... supabase/deploy/apply-migrations.sh [--check]
#   --check: só mostra o que seria aplicado, sem mudar nada.
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
# shellcheck source=../backup/postgres-bin.sh
. "$root/backup/postgres-bin.sh"
bin="$(postgres_bin)"
: "${DATABASE_URL:?Informe o endereço do banco em DATABASE_URL.}"
psql_run=("$bin/psql" -X -q -v ON_ERROR_STOP=1 "$DATABASE_URL")

applied="$("${psql_run[@]}" -At -c "select version from supabase_migrations.schema_migrations order by version")"
mapfile -t files < <(find "$root/migrations" -maxdepth 1 -name '*.sql' -printf '%f\n' | sort)
# O nome vira texto no registro do histórico, então só aceita o formato combinado.
for file in "${files[@]}"; do
  if [[ ! "$file" =~ ^[0-9]{14}_[a-z0-9_]+\.sql$ ]]; then
    echo "Nome de migração fora do padrão (AAAAMMDDHHMMSS_nome.sql): $file" >&2
    exit 1
  fi
done

version_of() { echo "${1%%_*}"; }
name_of() { local base="${1%.sql}"; echo "${base#*_}"; }

local_versions="$(for file in "${files[@]}"; do version_of "$file"; done)"
newest_applied="$(echo "$applied" | tail -n 1)"

problems=0
for version in $applied; do
  if ! grep -qx "$version" <<<"$local_versions"; then
    echo "O banco tem a migração $version, que não existe no repositório." >&2
    problems=1
  fi
done

pending=()
for file in "${files[@]}"; do
  version="$(version_of "$file")"
  grep -qx "$version" <<<"$applied" && continue
  if [[ -n "$newest_applied" && "$version" < "$newest_applied" ]]; then
    echo "A migração $file é mais antiga que a última aplicada ($newest_applied)." >&2
    problems=1
  fi
  pending+=("$file")
done

if [ "$problems" -ne 0 ]; then
  echo "O histórico do banco não bate com o repositório. Nada foi aplicado." >&2
  exit 1
fi
if [ "${#pending[@]}" -eq 0 ]; then
  echo "O banco já está em dia."
  exit 0
fi

for file in "${pending[@]}"; do
  if [ "${1:-}" = "--check" ]; then
    echo "Seria aplicada: $file"
    continue
  fi
  echo "Aplicando $file"
  "${psql_run[@]}" --single-transaction \
    -f "$root/migrations/$file" \
    -c "insert into supabase_migrations.schema_migrations (version, name)
        values ('$(version_of "$file")', '$(name_of "$file")')"
done
