import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { buildContentSecurityPolicy } from "@/shared/security/security-headers";
import {
  isPublicPath,
  signedInRedirectPath,
  signInRedirectPath,
} from "@/shared/session/public-paths";
import { refreshSession } from "@/shared/session/refresh-session";

const CONTENT_SECURITY_POLICY_HEADER = "Content-Security-Policy";

/**
 * Roda antes de toda tela: renova a sessão, manda para /entrar quem não entrou,
 * tira da tela de entrar quem já entrou e gera um nonce novo por resposta, para que só os scripts do Leakd rodem.
 */
export async function proxy(request: NextRequest): Promise<NextResponse> {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const contentSecurityPolicy = buildContentSecurityPolicy({
    nonce,
    isDevelopment: process.env.NODE_ENV === "development",
  });

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set(CONTENT_SECURITY_POLICY_HEADER, contentSecurityPolicy);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  const { isSignedIn } = await refreshSession(request, response);

  const redirectPath = pathToRedirect(request, isSignedIn);
  const finalResponse =
    redirectPath === null ? response : redirectKeepingSession(request, response, redirectPath);
  finalResponse.headers.set(CONTENT_SECURITY_POLICY_HEADER, contentSecurityPolicy);
  return finalResponse;
}

/** Para onde mandar a pessoa antes de abrir a tela, ou null para abrir normalmente. */
function pathToRedirect(request: NextRequest, isSignedIn: boolean): string | null {
  const { pathname, searchParams } = request.nextUrl;
  if (isSignedIn) {
    return signedInRedirectPath(pathname, searchParams.get("voltar"));
  }
  return isPublicPath(pathname) ? null : signInRedirectPath(pathname);
}

/** Redireciona levando junto os cookies renovados, para a sessão não se perder. */
function redirectKeepingSession(
  request: NextRequest,
  sessionResponse: NextResponse,
  path: string,
): NextResponse {
  const redirect = NextResponse.redirect(new URL(path, request.url));
  for (const cookie of sessionResponse.cookies.getAll()) {
    redirect.cookies.set(cookie);
  }
  return redirect;
}

export const config = {
  matcher: [
    {
      source: "/((?!_next/static|_next/image|favicon.ico).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
