import { ROUTES } from "@/shared/routes/routes";

// Endereço de mentira só para montar o caminho; nunca é acessado.
const SAME_SITE_BASE = "https://leakd.invalid";

/**
 * Para onde levar a pessoa depois de entrar. Só aceita telas do próprio Leakd,
 * para que um link malicioso não use o login para mandar alguém a outro site.
 *
 * Monta o caminho como o navegador faria e confere se continuou no mesmo site:
 * assim truques como "//golpe.com" ou uma tabulação no meio ("/\t/golpe.com")
 * não passam.
 */
export function afterSignInPath(requestedPath: string | null | undefined): string {
  if (typeof requestedPath !== "string" || !requestedPath.startsWith("/")) {
    return ROUTES.myApps;
  }
  const url = new URL(requestedPath, SAME_SITE_BASE);
  if (url.origin !== SAME_SITE_BASE) {
    return ROUTES.myApps;
  }
  return `${url.pathname}${url.search}${url.hash}`;
}
