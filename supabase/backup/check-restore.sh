#!/usr/bin/env bash
# Prova que a cópia funciona: abre o arquivo com a senha, restaura num Postgres
# descartável e confere que cada tabela tem o mesmo número de linhas do banco.
# Uso: check-restore.sh <arquivo da cópia>. Precisa de BACKUP_PASSPHRASE.
set -euo pipefail

: "${BACKUP_PASSPHRASE:?Falta BACKUP_PASSPHRASE}"
here="$(cd "$(dirname "$0")" && pwd)"
# shellcheck source=postgres-bin.sh
source "$here/postgres-bin.sh"
bin="$(postgres_bin)"
backup_file="$1"
work="$(mktemp -d)"
data="$work/pgdata"
port="${PG_RESTORE_PORT:-54330}"
psql_run=("$bin/psql" -X -q -v ON_ERROR_STOP=1 -h "$data" -p "$port" -U postgres -d postgres)

cleanup() { "$bin/pg_ctl" -D "$data" -m immediate stop >/dev/null 2>&1 || true; rm -rf "$work"; }
trap cleanup EXIT

gpg --batch --quiet --decrypt --pinentry-mode loopback --passphrase-fd 3 "$backup_file" \
  3<<<"$BACKUP_PASSPHRASE" | tar -C "$work" -xf -

"$bin/initdb" -D "$data" -U postgres --auth=trust >/dev/null
"$bin/pg_ctl" -D "$data" -o "-k $data -p $port -c listen_addresses=''" -w start >/dev/null
"${psql_run[@]}" -f "$here/prepare-restore.sql"
"$bin/pg_restore" --no-owner --no-privileges --exit-on-error --single-transaction \
  -h "$data" -p "$port" -U postgres -d postgres "$work/database.dump"
"${psql_run[@]}" -At -F ' ' -f "$here/table-counts.sql" >"$work/restored-counts.txt"

if ! cmp -s "$work/table-counts.txt" "$work/restored-counts.txt"; then
  echo "::error::A cópia restaurada não bate com o banco (número de linhas diferente)."
  exit 1
fi
echo "Cópia restaurada e conferida: todas as tabelas batem com o banco."
