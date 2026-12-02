import type { Finding } from "../finding/finding";
import type { CheckReport } from "../run/run-checks";
import { calculateScore } from "./calculate-score";

/** O resumo de uma análise, pronto para guardar e mostrar. */
export interface AnalysisSummary {
  /** A nota de 0 a 100. Fica vazia quando nenhuma verificação conseguiu concluir. */
  readonly score: number | null;
  readonly findings: readonly Finding[];
  readonly passedCheckIds: readonly string[];
  readonly notApplicableCheckIds: readonly string[];
  /** O que não deu para verificar. Aparece separado e nunca conta como aprovado. */
  readonly inconclusiveCheckIds: readonly string[];
}

export function summarizeReports(reports: readonly CheckReport[]): AnalysisSummary {
  const findings = reports.flatMap((report) =>
    report.outcome.status === "failed" ? report.outcome.findings : [],
  );
  const idsWithStatus = (status: CheckReport["outcome"]["status"]): string[] =>
    reports.filter((report) => report.outcome.status === status).map((report) => report.checkId);

  const passedCheckIds = idsWithStatus("passed");
  const hasConcludedCheck = passedCheckIds.length > 0 || findings.length > 0;

  return {
    score: hasConcludedCheck ? calculateScore(findings) : null,
    findings,
    passedCheckIds,
    notApplicableCheckIds: idsWithStatus("not-applicable"),
    inconclusiveCheckIds: idsWithStatus("inconclusive"),
  };
}
