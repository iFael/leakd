#!/usr/bin/env bash
# Alarme de limite: avisa quando o banco passar de 80% do que o plano grátis permite.
# Só mostra números quando passa do limite: o registro da tarefa no GitHub é público.
# Precisa de DATABASE_URL (acesso só de leitura).
set -euo pipefail

: "${DATABASE_URL:?Falta DATABASE_URL}"
here="$(cd "$(dirname "$0")" && pwd)"
# shellcheck source=postgres-bin.sh
source "$here/postgres-bin.sh"
bin="$(postgres_bin)"

# Limites do plano grátis do Supabase.
readonly FREE_DATABASE_MB=500
readonly FREE_MONTHLY_PEOPLE=50000
readonly ALARM_PERCENT=80

read -r database_mb people < <("$bin/psql" -X -q -At -F ' ' -v ON_ERROR_STOP=1 \
  --dbname="$DATABASE_URL" \
  -c "select pg_database_size(current_database()) / 1024 / 1024, (select count(*) from auth.users)")

alarm=0
check() {
  local label="$1" used="$2" limit="$3"
  local percent=$((used * 100 / limit))
  if [ "$percent" -ge "$ALARM_PERCENT" ]; then
    echo "::error::$label passou de $ALARM_PERCENT% do plano grátis (está em $percent%)."
    alarm=1
  fi
}
check "O tamanho do banco" "$database_mb" "$FREE_DATABASE_MB"
check "O número de contas" "$people" "$FREE_MONTHLY_PEOPLE"

if [ "$alarm" -eq 1 ]; then
  exit 1
fi
echo "Tudo abaixo de $ALARM_PERCENT% do plano grátis."
