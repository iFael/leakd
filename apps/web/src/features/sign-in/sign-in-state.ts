import { z } from "zod";

import { CAPTCHA_FIELD } from "./captcha-field-name";

/** O que a tela mostra depois de pedir o link de entrada. */
export type SignInState =
  | { readonly step: "askEmail"; readonly errorMessage?: string; readonly email?: string }
  | { readonly step: "checkEmail"; readonly email: string };

export const INITIAL_SIGN_IN_STATE: SignInState = { step: "askEmail" };

const emailSchema = z.email();

export function readEmail(formData: FormData): string | null {
  const value = formData.get("email");
  const email = typeof value === "string" ? value.trim().toLowerCase() : "";
  return emailSchema.safeParse(email).success ? email : null;
}

/** A resposta do anti-robô que veio com o formulário, se veio. */
export function readCaptcha(formData: FormData): string | undefined {
  const value = formData.get(CAPTCHA_FIELD);
  return typeof value === "string" && value !== "" ? value : undefined;
}

export const SIGN_IN_ERRORS = {
  invalidEmail: "Confira o e-mail: parece que falta alguma coisa.",
  robotCheck: "Não conseguimos confirmar que é você, e não um robô. Tente de novo.",
  recentlySent:
    "Acabamos de mandar um e-mail para você. Confira a caixa de entrada e o spam. Para pedir outro, espere um minuto.",
  tooManyAttempts: "Muitas tentativas seguidas. Espere um minuto e tente de novo.",
  unavailable: "Não conseguimos enviar agora. Tente de novo em instantes.",
} as const;

/** Traduz a resposta do serviço de login para uma frase que qualquer pessoa entende. */
export function describeSendError(code: string | undefined): string {
  if (code === "over_email_send_rate_limit") {
    return SIGN_IN_ERRORS.recentlySent;
  }
  if (code === "captcha_failed") {
    return SIGN_IN_ERRORS.robotCheck;
  }
  if (code === "over_request_rate_limit") {
    return SIGN_IN_ERRORS.tooManyAttempts;
  }
  return SIGN_IN_ERRORS.unavailable;
}
