#!/usr/bin/env bash
# Tira a cópia do banco e tranca com senha (AES-256).
# Uso: create-backup.sh <pasta de saída>. Mostra o caminho do arquivo criado.
# Precisa de DATABASE_URL (acesso só de leitura) e BACKUP_PASSPHRASE.
# Nada do conteúdo do banco aparece na saída: o registro da tarefa no GitHub é público.
set -euo pipefail

: "${DATABASE_URL:?Falta DATABASE_URL}"
: "${BACKUP_PASSPHRASE:?Falta BACKUP_PASSPHRASE}"
here="$(cd "$(dirname "$0")" && pwd)"
# shellcheck source=postgres-bin.sh
source "$here/postgres-bin.sh"
bin="$(postgres_bin)"
out_dir="$1"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

"$bin/pg_dump" --dbname="$DATABASE_URL" --format=custom --schema=public --schema=private --schema=auth \
  --file="$work/database.dump"
"$bin/psql" -X -q -At -F ' ' -v ON_ERROR_STOP=1 --dbname="$DATABASE_URL" \
  -f "$here/table-counts.sql" >"$work/table-counts.txt"

mkdir -p "$out_dir"
file="$out_dir/leakd-banco-$(date -u +%Y-%m-%d).tar.gpg"
tar -C "$work" -cf - database.dump table-counts.txt |
  gpg --batch --yes --quiet --symmetric --cipher-algo AES256 --pinentry-mode loopback \
    --passphrase-fd 3 --output "$file" 3<<<"$BACKUP_PASSPHRASE"
echo "$file"
