"use server";

import { createAccountStore } from "@leakd/dados";
import { redirect } from "next/navigation";

import { ROUTES } from "@/shared/routes/routes";
import { afterSignInPath } from "@/shared/session/after-sign-in-path";
import { createSupabaseServerClient } from "@/shared/supabase/server-client";

/** Mostrar as boas-vindas fez efeito: anota na conta para não aparecer de novo. */
async function markWelcomeAsSeen(): Promise<void> {
  const store = createAccountStore(await createSupabaseServerClient());
  await store.markWelcomeAsSeen();
}

/** Pular: anota e segue para onde a pessoa ia. */
export async function skipWelcome(formData: FormData): Promise<never> {
  await markWelcomeAsSeen();
  const requested = formData.get("voltar");
  redirect(afterSignInPath(typeof requested === "string" ? requested : null));
}

/** Último passo: anota e leva para verificar o primeiro app. */
export async function finishWelcome(): Promise<never> {
  await markWelcomeAsSeen();
  redirect(ROUTES.home);
}
