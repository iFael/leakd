import { createServerClient } from "@supabase/ssr";
import type { NextRequest, NextResponse } from "next/server";

import { environment } from "@/shared/environment/environment";

/**
 * Confere a sessão de quem fez o pedido e renova os cookies se o token estiver
 * perto de vencer. Devolve se a pessoa entrou. A assinatura do token é conferida;
 * um cookie inventado não passa.
 */
export async function refreshSession(
  request: NextRequest,
  response: NextResponse,
): Promise<{ readonly isSignedIn: boolean }> {
  const supabase = createServerClient(
    environment.NEXT_PUBLIC_SUPABASE_URL,
    environment.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet) => {
          for (const { name, value, options } of cookiesToSet) {
            request.cookies.set(name, value);
            response.cookies.set(name, value, options);
          }
        },
      },
    },
  );
  const { data, error } = await supabase.auth.getClaims();
  return { isSignedIn: error === null && data !== null };
}
