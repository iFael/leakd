import type { Finding, FixGuide } from "@leakd/motor";

export interface AnalysisFinding extends Finding {
  readonly id: string;
  readonly guide: FixGuide;
}

interface AnalysisBase {
  readonly id: string;
  readonly appAddress: string;
  readonly checkedAt: string;
}

/** Uma análise que terminou: a nota sai dos problemas encontrados. */
export interface Analysis extends AnalysisBase {
  readonly status: "completed";
  readonly findings: readonly AnalysisFinding[];
  /** Verificações que passaram: o que já está certo no app. */
  readonly passedChecks: readonly string[];
}

/** Uma análise que não conseguiu abrir o app (fora do ar, endereço errado ou bloqueio). */
export interface UnreachableAnalysis extends AnalysisBase {
  readonly status: "unreachable";
}

export type AnalysisRecord = Analysis | UnreachableAnalysis;
