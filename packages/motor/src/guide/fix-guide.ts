import type { Finding } from "../finding/finding";

/**
 * Como resolver um problema, em linguagem simples. Toda verificação usa este
 * mesmo molde, para todos os guias terem a mesma cara nas telas.
 */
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

/** Toda instrução para a IA termina igual: a IA não pode sair mexendo no resto do app. */
export const AI_INSTRUCTION_ENDING = "Não altere nenhuma outra parte do app.";

/** Monta o pedido para o assistente de IA, sempre com o mesmo fim. */
export function askAssistant(request: string): string {
  return `${request} ${AI_INSTRUCTION_ENDING}`;
}

/** O guia de cada problema de uma verificação. Pode depender de onde o problema apareceu. */
export type GuideBook = Readonly<Record<string, FixGuide | ((finding: Finding) => FixGuide)>>;

/**
 * Acha o guia do problema encontrado. Todo problema de toda verificação tem guia
 * (conferido nos testes), então um problema sem guia é erro de programação.
 */
export function findGuide(book: GuideBook, finding: Finding): FixGuide {
  const guide = book[finding.problemId];
  if (guide === undefined) throw new Error(`Problema sem guia: ${finding.problemId}`);
  return typeof guide === "function" ? guide(finding) : guide;
}
