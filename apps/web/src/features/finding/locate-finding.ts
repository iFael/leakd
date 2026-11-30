import type { Analysis, AnalysisFinding } from "@/features/analysis/analysis";
import { sortBySeverity } from "@/features/analysis/describe-analysis";

export interface LocatedFinding {
  readonly finding: AnalysisFinding;
  /** Posição na lista do resultado, começando em 1. */
  readonly position: number;
  readonly total: number;
  readonly nextFinding?: AnalysisFinding;
}

/** Acha o problema na mesma ordem em que ele aparece no resultado (do mais grave ao mais leve). */
export function locateFinding(analysis: Analysis, findingId: string): LocatedFinding | undefined {
  const findings = sortBySeverity(analysis.findings);
  const index = findings.findIndex((finding) => finding.id === findingId);
  const finding = findings[index];
  if (!finding) {
    return undefined;
  }
  const nextFinding = findings[index + 1];
  return {
    finding,
    position: index + 1,
    total: findings.length,
    ...(nextFinding && { nextFinding }),
  };
}
