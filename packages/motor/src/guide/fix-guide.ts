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
