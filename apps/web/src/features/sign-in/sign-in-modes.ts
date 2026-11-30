import { ROUTES } from "@/shared/routes/routes";

export type SignInMode = "signIn" | "signUp";

export interface SignInModeTexts {
  readonly title: string;
  readonly subtitle: string;
  readonly submitLabel: string;
  readonly switchQuestion: string;
  readonly switchLabel: string;
  /** Para onde a pessoa vai depois de entrar. Por enquanto não há login de verdade (Etapa 3). */
  readonly nextRoute: string;
}

export const SIGN_IN_MODES: Readonly<Record<SignInMode, SignInModeTexts>> = {
  signIn: {
    title: "Entrar no Leakd",
    subtitle: "Que bom ter você de volta.",
    submitLabel: "Entrar",
    switchQuestion: "Ainda não tem conta?",
    switchLabel: "Criar conta",
    nextRoute: ROUTES.myApps,
  },
  signUp: {
    title: "Criar sua conta",
    subtitle: "Leva menos de um minuto.",
    submitLabel: "Criar conta",
    switchQuestion: "Já tem conta?",
    switchLabel: "Entrar",
    nextRoute: ROUTES.welcome,
  },
};

export function otherMode(mode: SignInMode): SignInMode {
  return mode === "signIn" ? "signUp" : "signIn";
}
