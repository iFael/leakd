/** Por que um conector não conseguiu o que pediu. Nunca leva texto vindo da plataforma. */
export const CONNECTOR_FAILURES = [
  // A pessoa recusou na plataforma, ou a volta não prova que a conta é dela.
  "authorization-refused",
  // A conta autorizada não é da própria pessoa (no GitHub, a de uma organização ou de outra pessoa).
  "account-not-owned",
  // A pessoa tirou o acesso do Leakd direto na plataforma.
  "access-revoked",
  "project-not-found",
  "platform-unavailable",
  "too-large",
  "time-limit-reached",
  "unexpected-response",
] as const;

export type ConnectorFailure = (typeof CONNECTOR_FAILURES)[number];
