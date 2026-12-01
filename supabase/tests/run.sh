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
for migration in "$root"/migrations/*.sql; do
  echo "Aplicando $(basename "$migration")"
  "${psql_run[@]}" -f "$migration"
done
"${psql_run[@]}" -o /dev/null -f "$root/tests/access-rules.test.sql" 2>&1 | sed 's/^psql:[^ ]* NOTICE:  /  /'
echo "Trava de acesso conferida."
