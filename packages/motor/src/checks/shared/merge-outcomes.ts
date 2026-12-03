import type { CheckOutcome } from "../../check/check-outcome";
import { failedWith, inconclusive, notApplicable } from "../../check/check-outcome";

/**
 * Junta os resultados dos módulos de cada fornecedor numa resposta só: qualquer
 * problema conta; sem problema, o que não deu para verificar vem antes do "passou".
 */
export function mergeOutcomes(outcomes: readonly CheckOutcome[]): CheckOutcome {
  const findings = outcomes.flatMap((outcome) =>
    outcome.status === "failed" ? outcome.findings : [],
  );
  if (findings.length > 0) return failedWith(findings);
  const unfinished = outcomes.find((outcome) => outcome.status === "inconclusive");
  if (unfinished?.status === "inconclusive") return inconclusive(unfinished.reason);
  if (outcomes.some((outcome) => outcome.status === "passed")) return failedWith([]);
  return notApplicable("technology-not-used");
}
