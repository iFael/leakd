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
export function describeScore(score: number): ScoreVerdict {
  if (score < ATTENTION_THRESHOLD) {
    return { status: "danger", label: "Precisa de atenção" };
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
  return calculateScore(analysis.findings);
}

const SERIOUS_SEVERITIES: ReadonlySet<Severity> = new Set(["critical", "high"]);

/** Tem algum problema crítico ou grave? Sem nenhum, o app está "tudo certo". */
export function hasSeriousFindings(findings: readonly AnalysisFinding[]): boolean {
  return findings.some((finding) => SERIOUS_SEVERITIES.has(finding.severity));
}

export function summarizeFindings(count: number): string {
  if (count === 0) {
    return "Não encontramos nenhum problema.";
  }
  return count === 1 ? "Encontramos 1 problema." : `Encontramos ${String(count)} problemas.`;
}
