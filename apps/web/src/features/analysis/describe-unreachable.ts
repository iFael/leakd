/** O motivo de o app não abrir, em português simples. Motivo desconhecido: a tela mostra os comuns. */
const REASONS: Readonly<Record<string, string>> = {
  "access-blocked":
    "O app pediu login ou recusou o acesso de visitantes (por exemplo, a proteção de prévias da Vercel).",
  unreachable: "O app não respondeu. Ele pode estar fora do ar agora.",
  "time-limit-reached": "O app demorou demais para responder.",
  "invalid-address": "O endereço do app não é válido.",
  "blocked-address": "O endereço leva a uma rede interna, que o Leakd não visita por segurança.",
  "too-many-redirects": "O app manda o visitante de um endereço para outro sem parar.",
  "invalid-certificate": "O certificado da conexão segura do app não é válido.",
  "response-too-large": "A página do app é grande demais para ler.",
  "unexpected-error": "Algo deu errado do nosso lado durante a verificação.",
  "proof-gone":
    "O código que prova que o app é seu não está mais no site nem no domínio. Coloque o código de volta e confirme de novo.",
};

export function describeUnreachableReason(reason: string | undefined): string | undefined {
  return reason === undefined ? undefined : REASONS[reason];
}
