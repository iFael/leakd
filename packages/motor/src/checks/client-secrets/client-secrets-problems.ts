import type { CheckProblem } from "../../finding/finding";
import type { SecretKind } from "./secret-catalog";

export const CLIENT_SECRETS_CHECK_ID = "client-secrets";

/** Um problema para cada tipo de segredo, com a gravidade do estrago que ele causa. */
export const CLIENT_SECRETS_PROBLEMS = {
  payment: {
    id: "payment-key",
    severity: "critical",
    title: "Uma chave secreta de pagamento aparece no código do site",
  },
  cloud: {
    id: "cloud-key",
    severity: "critical",
    title: "Uma chave de acesso à nuvem aparece no código do site",
  },
  database: {
    id: "database-key",
    severity: "critical",
    title: "Uma chave com acesso total ao banco aparece no código do site",
  },
  "private-key": {
    id: "private-key",
    severity: "critical",
    title: "Uma chave privada aparece no código do site",
  },
  "code-hosting": {
    id: "code-hosting-key",
    severity: "critical",
    title: "Uma chave de acesso ao repositório de código aparece no código do site",
  },
  ai: {
    id: "ai-key",
    severity: "high",
    title: "Uma chave de inteligência artificial aparece no código do site",
  },
  email: {
    id: "email-key",
    severity: "high",
    title: "Uma chave de envio de e-mail aparece no código do site",
  },
  messaging: {
    id: "messaging-key",
    severity: "high",
    title: "Uma chave de mensagens (Slack, Discord ou Telegram) aparece no código do site",
  },
} as const satisfies Record<SecretKind, CheckProblem>;
