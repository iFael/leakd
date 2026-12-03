import type { CheckProblem } from "../../finding/finding";
import type { SecretKind } from "../client-secrets/secret-catalog";

export const CODE_SECRETS_CHECK_ID = "code-secrets";

/** Um problema para cada tipo de chave achada no código do repositório. */
export const CODE_SECRETS_PROBLEMS = {
  payment: {
    id: "payment-key-in-code",
    severity: "critical",
    title: "Uma chave secreta de pagamento está escrita no código do repositório",
  },
  cloud: {
    id: "cloud-key-in-code",
    severity: "critical",
    title: "Uma chave de acesso à nuvem está escrita no código do repositório",
  },
  database: {
    id: "database-key-in-code",
    severity: "critical",
    title: "Uma chave com acesso total ao banco está escrita no código do repositório",
  },
  "private-key": {
    id: "private-key-in-code",
    severity: "critical",
    title: "Uma chave privada está escrita no código do repositório",
  },
  "code-hosting": {
    id: "code-hosting-key-in-code",
    severity: "critical",
    title: "Uma chave de acesso ao GitHub ou ao GitLab está escrita no código do repositório",
  },
  ai: {
    id: "ai-key-in-code",
    severity: "high",
    title: "Uma chave de inteligência artificial está escrita no código do repositório",
  },
  email: {
    id: "email-key-in-code",
    severity: "high",
    title: "Uma chave de envio de e-mail está escrita no código do repositório",
  },
  messaging: {
    id: "messaging-key-in-code",
    severity: "high",
    title:
      "Uma chave de mensagens (Slack, Discord ou Telegram) está escrita no código do repositório",
  },
} as const satisfies Record<SecretKind, CheckProblem>;
