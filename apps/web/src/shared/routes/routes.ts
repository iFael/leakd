/**
 * Endereços de todas as telas, num lugar só. Os endereços ficam em português
 * porque aparecem para quem usa o Leakd.
 */
export const ROUTES = {
  home: "/",
  signIn: "/entrar",
  /** Para onde o Google, o GitHub e os links do e-mail devolvem a pessoa. */
  authCallback: "/auth/retorno",
  expiredLink: "/entrar/link-vencido",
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

/** Tela de provar que um app da pessoa é dela. */
export function proveOwnershipPath(appId: string): string {
  return `${ROUTES.proveOwnership}?${new URLSearchParams({ app: appId }).toString()}`;
}

export function connectPlatformPath(platform: string): string {
  return `${ROUTES.connectPlatform}?${new URLSearchParams({ plataforma: platform }).toString()}`;
}

export function findingPath(analysisId: string, findingId: string): string {
  return `${analysisPath(analysisId)}/${encodeURIComponent(findingId)}`;
}
