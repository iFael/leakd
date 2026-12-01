import { createAccountStore } from "@leakd/dados";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { firstAccessPath } from "@/features/welcome/first-access";
import { ROUTES } from "@/shared/routes/routes";
import { completeSignIn } from "@/shared/session/complete-sign-in";
import { createSupabaseServerClient } from "@/shared/supabase/server-client";

/**
 * Volta do Google, do GitHub ou do botão do e-mail: termina o login e segue para o app.
 * No primeiro acesso, passa antes pelas boas-vindas.
 */
export async function GET(request: NextRequest): Promise<NextResponse> {
  const supabase = await createSupabaseServerClient();
  const path = await completeSignIn(supabase, request.nextUrl.searchParams);
  if (path === ROUTES.expiredLink) {
    return NextResponse.redirect(new URL(path, request.url));
  }
  const account = await createAccountStore(supabase).getCurrentAccount();
  return NextResponse.redirect(new URL(firstAccessPath(path, account), request.url));
}
