import { ROUTES } from "@/shared/routes/routes";

/** Avisos que a tela de entrar sabe mostrar. Só textos fixos: o endereço nunca vira texto na tela. */
const SIGN_IN_NOTICES = {
  "conta-excluida": "Sua conta e todos os seus dados foram excluídos.",
} as const;

export type SignInNoticeId = keyof typeof SIGN_IN_NOTICES;

function isNoticeId(value: string): value is SignInNoticeId {
  return Object.hasOwn(SIGN_IN_NOTICES, value);
}

export function signInNotice(id: string | string[] | undefined): string | undefined {
  return typeof id === "string" && isNoticeId(id) ? SIGN_IN_NOTICES[id] : undefined;
}

/** A tela de entrar com um aviso no topo. */
export function signInWithNoticePath(id: SignInNoticeId): string {
  return `${ROUTES.signIn}?${new URLSearchParams({ aviso: id }).toString()}`;
}
