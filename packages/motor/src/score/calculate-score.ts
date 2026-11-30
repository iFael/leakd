import type { Finding, Severity } from "../finding/finding";

export const MAXIMUM_SCORE = 100;
export const MINIMUM_SCORE = 0;

/** Quanto cada problema tira da nota, conforme a gravidade. */
export const PENALTY_BY_SEVERITY: Readonly<Record<Severity, number>> = {
  critical: 40,
  high: 20,
  medium: 8,
  low: 2,
};

/** Calcula a nota de 0 a 100: começa em 100 e cada problema desconta pela gravidade. */
export function calculateScore(findings: readonly Finding[]): number {
  const totalPenalty = findings.reduce(
    (sum, finding) => sum + PENALTY_BY_SEVERITY[finding.severity],
    0,
  );
  return Math.max(MINIMUM_SCORE, MAXIMUM_SCORE - totalPenalty);
}
