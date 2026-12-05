import type { CheckSource, Finding, FixGuide } from "@leakd/motor";

export interface AnalysisFinding extends Finding {
  readonly id: string;
  readonly guide: FixGuide;
  /** Onde o problema foi visto: na página do app ou por dentro, numa plataforma ligada. */
  readonly source: CheckSource;
}

interface AnalysisBase {
  readonly id: string;
  /** O app analisado. Vazio nas análises de exemplo, que não podem ser refeitas. */
  readonly appId?: string;
  readonly appAddress: string;
  readonly checkedAt: string;
}

/** Uma análise que terminou: a nota sai dos problemas encontrados. */
export interface Analysis extends AnalysisBase {
  readonly status: "completed";
  /** Nota original do motor; exemplos calculam a nota a partir dos achados. */
  readonly score?: number;
  /** Achados antigos sem guia atual continuam contando para o veredito. */
  readonly hasUnlistedSeriousFindings?: boolean;
  readonly findings: readonly AnalysisFinding[];
  /** Verificações que passaram: o que já está certo no app. */
  readonly passedChecks: readonly string[];
  /** Verificações que não deu para concluir. Nunca contam como aprovadas. */
  readonly inconclusiveChecks?: readonly string[];
}

/** Uma análise que ainda está rodando no servidor. */
export interface ScanningAnalysis extends AnalysisBase {
  readonly status: "scanning";
}

/** Uma análise que não conseguiu abrir o app (fora do ar, endereço errado ou bloqueio). */
export interface UnreachableAnalysis extends AnalysisBase {
  readonly status: "unreachable";
  /** O motivo dado pelo motor (ex.: "access-blocked"). Sem motivo, a tela mostra os mais comuns. */
  readonly reason?: string;
}

export type AnalysisRecord = Analysis | ScanningAnalysis | UnreachableAnalysis;
