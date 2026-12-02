#!/usr/bin/env bash
# Acessa o banco pela internet, como o site faz. Mantém o plano grátis acordado
# (ele dorme depois de 7 dias sem uso) e falha se o banco não responder.
# Precisa de SUPABASE_URL e SUPABASE_PUBLISHABLE_KEY (a chave pública do site).
set -euo pipefail

: "${SUPABASE_URL:?Falta SUPABASE_URL}"
: "${SUPABASE_PUBLISHABLE_KEY:?Falta SUPABASE_PUBLISHABLE_KEY}"

status="$(curl -sS -o /dev/null -w '%{http_code}' --max-time 30 \
  -H "apikey: $SUPABASE_PUBLISHABLE_KEY" \
  "$SUPABASE_URL/rest/v1/profiles?select=id&limit=1" || echo "sem resposta")"
if [ "$status" != "200" ]; then
  echo "::error::O banco não respondeu ($status)."
  exit 1
fi
echo "O banco respondeu."
