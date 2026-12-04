/** Os avisos da tela de conectar, escolhidos pelo código que volta no endereço (?erro=). */
export const CONNECT_ERRORS = {
  recusado:
    "A plataforma não confirmou a autorização. Se a conta é de uma organização, peça para quem administra aprovar o Leakd e tente de novo.",
  "outra-conta":
    "Por enquanto, o Leakd lê só repositórios da sua própria conta do GitHub. Instale o app do Leakd na sua conta pessoal e escolha os repositórios lá.",
  expirado: "A autorização demorou ou foi aberta em outra aba. Comece de novo por aqui.",
  indisponivel: "Não conseguimos falar com a plataforma agora. Tente de novo daqui a pouco.",
} as const;

export type ConnectError = keyof typeof CONNECT_ERRORS;

export function isConnectError(code: string | undefined): code is ConnectError {
  return code !== undefined && Object.hasOwn(CONNECT_ERRORS, code);
}
