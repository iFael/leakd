#!/usr/bin/env bash
# Envia ou baixa um arquivo da Backblaze (pela interface compatível com S3).
# Uso: b2-copy.sh <origem> <destino>; o lado da Backblaze começa com s3://.
# Precisa de AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY (a chave da Backblaze) e B2_ENDPOINT.
set -euo pipefail

: "${AWS_ACCESS_KEY_ID:?Falta a chave da Backblaze}"
: "${AWS_SECRET_ACCESS_KEY:?Falta a chave da Backblaze}"
: "${B2_ENDPOINT:?Falta B2_ENDPOINT}"

# Uma chave colada com espaço ou quebra de linha no fim quebra o pedido; tira antes.
AWS_ACCESS_KEY_ID="$(printf '%s' "$AWS_ACCESS_KEY_ID" | tr -d '[:space:]')"
AWS_SECRET_ACCESS_KEY="$(printf '%s' "$AWS_SECRET_ACCESS_KEY" | tr -d '[:space:]')"
export AWS_ACCESS_KEY_ID AWS_SECRET_ACCESS_KEY

aws s3 cp --only-show-errors --endpoint-url "$B2_ENDPOINT" "$1" "$2"
