import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { completeSignIn } from "@/shared/session/complete-sign-in";
import { createSupabaseServerClient } from "@/shared/supabase/server-client";

/** Volta do Google, do GitHub ou do botão do e-mail: termina o login e segue para o app. */
export async function GET(request: NextRequest): Promise<NextResponse> {
  const supabase = await createSupabaseServerClient();
  const path = await completeSignIn(supabase, request.nextUrl.searchParams);
  return NextResponse.redirect(new URL(path, request.url));
}
