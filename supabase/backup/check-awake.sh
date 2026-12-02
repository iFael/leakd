#!/usr/bin/env bash
# Chama o Supabase pela internet, como o site faz, e falha se ele não responder.
# Junto com a cópia (que lê o banco), mantém o plano grátis acordado: ele dorme
# depois de 7 dias sem uso.
# Precisa de SUPABASE_URL e SUPABASE_PUBLISHABLE_KEY (a chave pública do site).
set -euo pipefail

: "${SUPABASE_URL:?Falta SUPABASE_URL}"
: "${SUPABASE_PUBLISHABLE_KEY:?Falta SUPABASE_PUBLISHABLE_KEY}"

status="$(curl -sS -o /dev/null -w '%{http_code}' --max-time 30 \
  -H "apikey: $SUPABASE_PUBLISHABLE_KEY" \
  "$SUPABASE_URL/auth/v1/health" || echo "sem resposta")"
if [ "$status" != "200" ]; then
  echo "::error::O Supabase não respondeu ($status)."
  exit 1
fi
echo "O Supabase respondeu."
