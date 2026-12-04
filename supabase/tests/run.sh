#!/usr/bin/env bash
# Sobe um Postgres descartável, aplica as migrações e roda os testes da trava.
# Uso: supabase/tests/run.sh (precisa do Postgres 16 ou mais novo instalado).
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
# O Postgres do Ubuntu fica em /usr/lib/postgresql/<versão>/bin; usa a versão mais nova.
bin="${PG_BIN:-$(ls -d /usr/lib/postgresql/*/bin 2>/dev/null | sort -V | tail -n 1)}"
if [ ! -x "$bin/initdb" ]; then
  echo "Postgres não encontrado. Instale o Postgres 16+ ou informe a pasta em PG_BIN." >&2
  exit 1
fi
data="$(mktemp -d)"
port="${PG_TEST_PORT:-54329}"
psql_run=("$bin/psql" -X -q -v ON_ERROR_STOP=1 -h "$data" -p "$port" -U postgres -d postgres)

cleanup() { "$bin/pg_ctl" -D "$data" -m immediate stop >/dev/null 2>&1 || true; rm -rf "$data"; }
trap cleanup EXIT

"$bin/initdb" -D "$data" -U postgres --auth=trust >/dev/null
"$bin/pg_ctl" -D "$data" -o "-k $data -p $port -c listen_addresses=''" -w start >/dev/null

"${psql_run[@]}" -f "$root/tests/supabase-stub.sql"
"${psql_run[@]}" -f "$root/tests/migrations-history-stub.sql"
# Aplica as migrações com o mesmo programa que atualiza o banco de verdade.
export DATABASE_URL="postgresql://postgres@/postgres?host=$data&port=$port"
"$root/deploy/apply-migrations.sh"
"$root/deploy/apply-migrations.sh" | grep -qx "O banco já está em dia."
# Histórico que não bate com o repositório: o aplicador para sem mudar nada.
"${psql_run[@]}" -c "insert into supabase_migrations.schema_migrations (version) values ('20000101000000')"
if "$root/deploy/apply-migrations.sh" 2>/dev/null; then
  echo "O aplicador deveria ter parado com um histórico diferente do repositório." >&2
  exit 1
fi
"${psql_run[@]}" -c "delete from supabase_migrations.schema_migrations where version = '20000101000000'"
echo "Aplicador de migrações conferido."
"${psql_run[@]}" -o /dev/null -f "$root/tests/access-rules.test.sql" 2>&1 | sed 's/^psql:[^ ]* NOTICE:  /  /'
echo "Trava de acesso conferida."

# Exercita os mesmos programas da cópia diária com as migrações atuais e dados fictícios.
"${psql_run[@]}" -c "insert into auth.users (id, email) values ('00000000-0000-0000-0000-00000000000c', 'backup@example.invalid')"
"${psql_run[@]}" -c "insert into public.apps (owner_id, name, address) values ('00000000-0000-0000-0000-00000000000c', 'App de teste', 'https://example.invalid')"
export BACKUP_PASSPHRASE="teste-local-sem-dados-reais"
backup_file="$(DATABASE_URL="postgresql://backup_reader@/postgres?host=$data&port=$port" "$root/backup/create-backup.sh" "$data/backup")"
"$root/backup/check-restore.sh" "$backup_file"
if BACKUP_PASSPHRASE="senha-incorreta" "$root/backup/check-restore.sh" "$backup_file" 2>/dev/null; then
  echo "A restauração deveria ter recusado a senha incorreta." >&2
  exit 1
fi
echo "Cópia de segurança conferida."
