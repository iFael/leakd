import "server-only";

import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

import { environment } from "@/shared/environment/environment";

/**
 * Cliente do Supabase para telas e ações do servidor. A sessão fica em cookies
 * que só o servidor lê; o navegador nunca guarda o token em lugar acessível a scripts.
 */
export async function createSupabaseServerClient(): Promise<SupabaseClient> {
  const cookieStore = await cookies();
  return createServerClient(
    environment.NEXT_PUBLIC_SUPABASE_URL,
    environment.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (cookiesToSet) => {
          try {
            for (const { name, value, options } of cookiesToSet) {
              cookieStore.set(name, value, options);
            }
          } catch {
            // Telas do servidor não podem gravar cookies; o proxy renova a sessão por elas.
          }
        },
      },
    },
  );
}
