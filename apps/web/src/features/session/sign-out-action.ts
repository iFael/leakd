"use server";

import { redirect } from "next/navigation";

import { ROUTES } from "@/shared/routes/routes";
import { createSupabaseServerClient } from "@/shared/supabase/server-client";

/** Sai da conta neste aparelho e volta para a tela de entrar. */
export async function signOut(): Promise<never> {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut({ scope: "local" });
  redirect(ROUTES.signIn);
}
