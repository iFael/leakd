/** O que a tela mostra depois de pedir para ligar um projeto a um app. */
export interface LinkProjectState {
  readonly errorMessage?: string;
}

export const INITIAL_LINK_PROJECT_STATE: LinkProjectState = {};

export const LINK_PROJECT_ERRORS = {
  missingChoice: "Escolha o projeto e o app.",
  notFound: "Esse projeto ou esse app não está mais disponível. Atualize a página.",
  unavailable: "Não conseguimos ligar agora. Tente de novo daqui a pouco.",
} as const;
