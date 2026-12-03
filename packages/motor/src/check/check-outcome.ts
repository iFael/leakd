import type { Finding } from "../finding/finding";

/**
 * Por que uma verificação não se aplica ao app: o app não usa a tecnologia (ex.: Supabase),
 * não tem o recurso, ou a verificação é por dentro e a plataforma dela não está ligada.
 */
export const NOT_APPLICABLE_REASONS = [
  "technology-not-used",
  "feature-not-found",
  "platform-not-connected",
] as const;

export type NotApplicableReason = (typeof NOT_APPLICABLE_REASONS)[number];

/** Por que não deu para verificar. Nunca conta como "passou". */
export const INCONCLUSIVE_REASONS = [
  "app-unreachable",
  "time-limit-reached",
  "request-limit-reached",
  "response-too-large",
  "blocked-by-app",
  "unexpected-response",
  "unexpected-error",
  // A plataforma ligada (código, hospedagem ou banco) não pôde ser lida nesta análise.
  "platform-unreachable",
] as const;

export type InconclusiveReason = (typeof INCONCLUSIVE_REASONS)[number];

/** O resultado de uma verificação: um dos quatro, sempre. */
export type CheckOutcome =
  | { readonly status: "passed" }
  | { readonly status: "failed"; readonly findings: readonly [Finding, ...Finding[]] }
  | { readonly status: "not-applicable"; readonly reason: NotApplicableReason }
  | { readonly status: "inconclusive"; readonly reason: InconclusiveReason };

export type CheckStatus = CheckOutcome["status"];

export function passed(): CheckOutcome {
  return { status: "passed" };
}

/** Sem problema na lista, a verificação passou: não existe "falhou sem motivo". */
export function failedWith(findings: readonly Finding[]): CheckOutcome {
  const [first, ...rest] = findings;
  return first === undefined ? passed() : { status: "failed", findings: [first, ...rest] };
}

export function notApplicable(reason: NotApplicableReason): CheckOutcome {
  return { status: "not-applicable", reason };
}

export function inconclusive(reason: InconclusiveReason): CheckOutcome {
  return { status: "inconclusive", reason };
}
