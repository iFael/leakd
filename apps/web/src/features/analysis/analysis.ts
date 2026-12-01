import type { Finding } from "@leakd/motor";

/** Como resolver um problema, em linguagem simples. */
export interface FixGuide {
  /** O que está acontecendo e por que importa. */
  readonly explanation: string;
  /** Texto pronto para colar no assistente de IA. */
  readonly aiInstruction: string;
  readonly manualIntroduction: string;
  readonly manualCode: string;
  /** O que a pessoa deve ver quando o problema estiver resolvido. */
  readonly fixedConfirmation: string;
}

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
