/**
 * Endereços de todas as telas, num lugar só. Os endereços ficam em português
 * porque aparecem para quem usa o Leakd.
 */
export const ROUTES = {
  home: "/",
  signIn: "/entrar",
  welcome: "/boas-vindas",
  proveOwnership: "/provar",
  connectPlatform: "/conectar",
  assistant: "/assistente",
  myApps: "/meus-apps",
  plans: "/planos",
  settings: "/configuracoes",
} as const;

export function analysisPath(analysisId: string): string {
  return `/analises/${encodeURIComponent(analysisId)}`;
}

export function findingPath(analysisId: string, findingId: string): string {
  return `${analysisPath(analysisId)}/${encodeURIComponent(findingId)}`;
}
