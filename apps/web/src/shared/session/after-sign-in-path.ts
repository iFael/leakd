import { ROUTES } from "@/shared/routes/routes";

/**
 * Para onde levar a pessoa depois de entrar. Só aceita telas do próprio Leakd,
 * para que um link malicioso não use o login para mandar alguém a outro site.
 */
export function afterSignInPath(requestedPath: string | null | undefined): string {
  const isOwnScreen =
    typeof requestedPath === "string" &&
    requestedPath.startsWith("/") &&
    !requestedPath.startsWith("//") &&
    !requestedPath.includes("\\");
  return isOwnScreen ? requestedPath : ROUTES.myApps;
}
