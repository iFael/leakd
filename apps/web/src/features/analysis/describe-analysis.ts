import type { Status } from "@leakd/interface";
import { SEVERITIES, calculateScore } from "@leakd/motor";
import type { Severity } from "@leakd/motor";

import type { Analysis, AnalysisFinding } from "./analysis";

const ATTENTION_THRESHOLD = 60;
const PROTECTED_THRESHOLD = 85;

export interface ScoreVerdict {
  readonly status: Status;
  readonly label: string;
}

/** Traduz a nota numa frase curta e numa cor do guia. */
export function describeScore(
  score: number,
  hasSeriousProblems = false,
  hasInconclusiveChecks = false,
): ScoreVerdict {
  if (hasSeriousProblems || score < ATTENTION_THRESHOLD) {
    return { status: "danger", label: "Precisa de atenção" };
  }
  if (hasInconclusiveChecks) {
    return { status: "warning", label: "Verificação incompleta" };
  }
  if (score < PROTECTED_THRESHOLD) {
    return { status: "warning", label: "Pode melhorar" };
  }
  return { status: "secure", label: "Bem protegido" };
}

/** Problemas do mais grave ao mais leve, mantendo a ordem original entre os de mesma gravidade. */
export function sortBySeverity(findings: readonly AnalysisFinding[]): AnalysisFinding[] {
  return [...findings].sort(
    (first, second) => SEVERITIES.indexOf(first.severity) - SEVERITIES.indexOf(second.severity),
  );
}

export function scoreOf(analysis: Analysis): number {
  return analysis.score ?? calculateScore(analysis.findings);
}

const SERIOUS_SEVERITIES: ReadonlySet<Severity> = new Set(["critical", "high"]);

/** Tem algum problema crítico ou grave? */
export function hasSeriousFindings(
  findings: readonly Pick<AnalysisFinding, "severity">[],
): boolean {
  return findings.some((finding) => SERIOUS_SEVERITIES.has(finding.severity));
}

export function describeAnalysis(analysis: Analysis): ScoreVerdict {
  return describeScore(
    scoreOf(analysis),
    analysis.hasUnlistedSeriousFindings === true || hasSeriousFindings(analysis.findings),
    (analysis.inconclusiveChecks?.length ?? 0) > 0,
  );
}

export function summarizeFindings(count: number): string {
  if (count === 0) {
    return "Não encontramos nenhum problema.";
  }
  return count === 1 ? "Encontramos 1 problema." : `Encontramos ${String(count)} problemas.`;
}

const SEVERITY_SUMMARY_LABELS: Readonly<Record<Severity, string>> = {
  critical: "Críticos",
  high: "Graves",
  medium: "Médios",
  low: "Baixos",
};

export function summarizeSeverities(findings: readonly AnalysisFinding[]): string {
  return SEVERITIES.map((severity) => {
    const count = findings.filter((finding) => finding.severity === severity).length;
    return `${SEVERITY_SUMMARY_LABELS[severity]}: ${String(count)}`;
  }).join(" · ");
}
