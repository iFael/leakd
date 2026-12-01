import { ROUTES } from "@/shared/routes/routes";

import { afterSignInPath } from "./after-sign-in-path";

/** Telas que qualquer pessoa abre sem ter entrado. Todo o resto pede login. */
const PUBLIC_PATHS: readonly string[] = [ROUTES.signIn, ROUTES.authCallback];

export function isPublicPath(pathname: string): boolean {
  return PUBLIC_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

/** Para onde mandar quem ainda não entrou, guardando a tela que a pessoa queria abrir. */
export function signInRedirectPath(requestedPath: string): string {
  if (requestedPath === ROUTES.home) {
    return ROUTES.signIn;
  }
  return `${ROUTES.signIn}?${new URLSearchParams({ voltar: requestedPath }).toString()}`;
}

/**
 * Quem já entrou não precisa ver a tela de entrar: segue direto para o app
 * (ou para a tela que queria abrir). Devolve null quando não há o que mudar.
 */
export function signedInRedirectPath(
  pathname: string,
  requestedPath: string | null,
): string | null {
  return pathname === ROUTES.signIn ? afterSignInPath(requestedPath) : null;
}
