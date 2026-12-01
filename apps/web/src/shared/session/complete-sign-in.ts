import type { EmailOtpType, SupabaseClient } from "@supabase/supabase-js";

import { ROUTES } from "@/shared/routes/routes";

import { afterSignInPath } from "./after-sign-in-path";

const EMAIL_LINK_TYPES: readonly EmailOtpType[] = [
  "email",
  "magiclink",
  "signup",
  "invite",
  "recovery",
  "email_change",
];

function isEmailLinkType(value: string | null): value is EmailOtpType {
  return EMAIL_LINK_TYPES.some((type) => type === value);
}

/** Usa o código do Google/GitHub ou o link do e-mail. Diz se deu certo. */
async function useSignInLink(
  supabase: SupabaseClient,
  searchParams: URLSearchParams,
): Promise<boolean> {
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type");

  if (code !== null) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    return error === null;
  }
  if (tokenHash !== null && isEmailLinkType(type)) {
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    return error === null;
  }
  return false;
}

async function isAlreadySignedIn(supabase: SupabaseClient): Promise<boolean> {
  const { data, error } = await supabase.auth.getClaims();
  return error === null && data !== null;
}

/**
 * Termina o login quando a pessoa volta do Google, do GitHub ou do botão do e-mail.
 * Devolve a tela para onde ela vai. Se o link não vale mais e a pessoa já está
 * conectada (ex.: clicou no mesmo botão duas vezes), segue para o app; senão,
 * mostra a tela de link vencido.
 */
export async function completeSignIn(
  supabase: SupabaseClient,
  searchParams: URLSearchParams,
): Promise<string> {
  const destination = afterSignInPath(searchParams.get("voltar"));
  if (await useSignInLink(supabase, searchParams)) {
    return destination;
  }
  return (await isAlreadySignedIn(supabase)) ? destination : ROUTES.expiredLink;
}
