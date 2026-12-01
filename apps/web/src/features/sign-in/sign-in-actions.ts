"use server";

import { redirect } from "next/navigation";

import { environment } from "@/shared/environment/environment";
import { ROUTES } from "@/shared/routes/routes";
import { afterSignInPath } from "@/shared/session/after-sign-in-path";
import { siteOrigin } from "@/shared/session/site-origin";
import { createSupabaseServerClient } from "@/shared/supabase/server-client";

import { describeSendError, readCaptcha, readEmail, SIGN_IN_ERRORS } from "./sign-in-state";
import type { SignInState } from "./sign-in-state";

export type SignInProvider = "github" | "google";

function callbackUrl(requestedPath: string | null): string {
  const origin = siteOrigin({
    siteUrl: environment.NEXT_PUBLIC_SITE_URL,
    vercelEnvironment: process.env.VERCEL_ENV,
    vercelBranchUrl: process.env.VERCEL_BRANCH_URL,
  });
  const url = new URL(ROUTES.authCallback, origin);
  url.searchParams.set("voltar", afterSignInPath(requestedPath));
  return url.toString();
}

function readRequestedPath(formData: FormData): string | null {
  const value = formData.get("voltar");
  return typeof value === "string" ? value : null;
}

/** Manda o e-mail com o botão de entrar. A conta é criada no primeiro acesso. */
export async function sendSignInLink(
  _state: SignInState,
  formData: FormData,
): Promise<SignInState> {
  const email = readEmail(formData);
  if (email === null) {
    return { step: "askEmail", errorMessage: SIGN_IN_ERRORS.invalidEmail };
  }
  const supabase = await createSupabaseServerClient();
  const captchaToken = readCaptcha(formData);
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: callbackUrl(readRequestedPath(formData)),
      ...(captchaToken === undefined ? {} : { captchaToken }),
    },
  });
  if (error !== null) {
    return { step: "askEmail", errorMessage: describeSendError(error.code), email };
  }
  return { step: "checkEmail", email };
}

/** Leva a pessoa para entrar no Google ou no GitHub. */
export async function signInWithProvider(
  provider: SignInProvider,
  formData: FormData,
): Promise<never> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: { redirectTo: callbackUrl(readRequestedPath(formData)) },
  });
  if (error !== null) {
    redirect(ROUTES.expiredLink);
  }
  redirect(data.url);
}
