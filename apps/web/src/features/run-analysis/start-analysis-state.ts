/** O que a tela mostra quando a análise não pôde começar. */
export interface StartAnalysisState {
  readonly errorMessage: string;
}

export const START_ANALYSIS_ERRORS = {
  appNotFound: "Não encontramos este app na sua conta.",
  notProven: "Antes de verificar, mostre que o app é seu.",
  proofGone:
    "O código de prova não está mais no seu site ou domínio. Coloque o código de volta e confirme de novo.",
  alreadyRunning: "Este app já está sendo verificado. Aguarde terminar.",
  tooMany: "Este app já foi verificado várias vezes na última hora. Tente de novo mais tarde.",
  unavailable: "Não conseguimos começar a verificação agora. Tente de novo em alguns minutos.",
} as const;
