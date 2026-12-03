/** O tipo de segredo, que decide a gravidade e o guia. */
export const SECRET_KINDS = [
  "payment",
  "cloud",
  "database",
  "private-key",
  "code-hosting",
  "ai",
  "email",
  "messaging",
] as const;

export type SecretKind = (typeof SECRET_KINDS)[number];

/** Um formato de chave secreta. O nome aparece para a pessoa, junto com o começo da chave. */
export interface SecretFormat {
  readonly name: string;
  readonly kind: SecretKind;
  /** Sempre com tamanhos limitados: o texto vem do app analisado e não pode travar a leitura. */
  readonly pattern: RegExp;
}

/**
 * Os formatos de chave que nunca podem ir para o navegador. Chaves feitas para
 * ficar no site (como a chave pública do Stripe, a do Firebase ou a anônima do
 * Supabase) ficam de fora de propósito: apontar essas seria alarme falso.
 * Formato novo entra aqui, sem mexer na verificação.
 */
export const SECRET_CATALOG: readonly SecretFormat[] = [
  { name: "Stripe", kind: "payment", pattern: /\b[sr]k_live_[0-9a-zA-Z]{24,99}\b/g },
  {
    name: "Mercado Pago",
    kind: "payment",
    pattern: /\bAPP_USR-\d{16}-\d{6}-[0-9a-f]{32}-\d{6,12}\b/g,
  },
  { name: "Asaas", kind: "payment", pattern: /\$aact_[A-Za-z0-9+/=:_$-]{40,400}/g },
  { name: "Amazon (AWS)", kind: "cloud", pattern: /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/g },
  {
    name: "Banco de dados com senha",
    kind: "database",
    pattern:
      /\b(?:postgres(?:ql)?|mysql|mariadb|mongodb(?:\+srv)?|rediss?|amqps?):\/\/[^\s:"'`/@]{1,100}:[^\s"'`/@]{1,200}@[^\s"'`/]{1,200}/g,
  },
  {
    name: "Supabase (chave secreta)",
    kind: "database",
    pattern: /\bsb_secret_[A-Za-z0-9_-]{20,200}/g,
  },
  {
    name: "Chave privada",
    kind: "private-key",
    pattern: /-----BEGIN (?:RSA |EC |DSA |OPENSSH |ENCRYPTED |PGP )?PRIVATE KEY(?: BLOCK)?-----/g,
  },
  {
    name: "GitHub",
    kind: "code-hosting",
    pattern: /\b(?:gh[pousr]_[A-Za-z0-9]{36,255}|github_pat_[A-Za-z0-9_]{60,255})\b/g,
  },
  { name: "GitLab", kind: "code-hosting", pattern: /\bglpat-[A-Za-z0-9_-]{20,64}\b/g },
  { name: "OpenAI", kind: "ai", pattern: /\bsk-(?:proj|svcacct|admin)-[A-Za-z0-9_-]{20,300}/g },
  { name: "Anthropic", kind: "ai", pattern: /\bsk-ant-(?:api|admin)\d{2}-[A-Za-z0-9_-]{80,200}/g },
  { name: "Groq", kind: "ai", pattern: /\bgsk_[A-Za-z0-9]{48,64}\b/g },
  { name: "Hugging Face", kind: "ai", pattern: /\bhf_[A-Za-z0-9]{34,64}\b/g },
  { name: "Replicate", kind: "ai", pattern: /\br8_[A-Za-z0-9]{37,64}\b/g },
  { name: "SendGrid", kind: "email", pattern: /\bSG\.[A-Za-z0-9_-]{22}\.[A-Za-z0-9_-]{43}\b/g },
  { name: "Resend", kind: "email", pattern: /\bre_[A-Za-z0-9]{8,12}_[A-Za-z0-9]{20,40}\b/g },
  { name: "Mailgun", kind: "email", pattern: /\bkey-[0-9a-f]{32}\b/g },
  { name: "Slack", kind: "messaging", pattern: /\bxox[abposr]-[0-9A-Za-z-]{10,250}/g },
  {
    name: "Slack (webhook)",
    kind: "messaging",
    pattern:
      /https:\/\/hooks\.slack\.com\/services\/T[A-Z0-9]{6,12}\/B[A-Z0-9]{6,12}\/[A-Za-z0-9]{20,40}/g,
  },
  {
    name: "Discord (webhook)",
    kind: "messaging",
    pattern:
      /https:\/\/(?:ptb\.|canary\.)?discord(?:app)?\.com\/api\/webhooks\/\d{15,22}\/[A-Za-z0-9_-]{50,100}/g,
  },
  { name: "Telegram (robô)", kind: "messaging", pattern: /\b\d{8,10}:AA[A-Za-z0-9_-]{33}\b/g },
];
