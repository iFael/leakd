import type { OwnershipCheckResult, SiteOwnershipMethod } from "@leakd/motor";

export interface OwnershipCheckState {
  readonly status: "idle" | "confirmed" | "failed";
  readonly message: string;
}

export const INITIAL_OWNERSHIP_CHECK_STATE: OwnershipCheckState = {
  status: "idle",
  message: "Depois de colocar, clique para a gente conferir.",
};

export const CONFIRMED_STATE: OwnershipCheckState = {
  status: "confirmed",
  message: "Pronto, confirmamos que o app é seu.",
};

export const OWNERSHIP_CHECK_ERRORS = {
  appNotFound: "Não encontramos este app na sua conta.",
  notSaved:
    "Achamos o código, mas não conseguimos guardar a confirmação agora. Tente de novo daqui a pouco.",
} as const;

const NOT_FOUND_MESSAGES: Record<SiteOwnershipMethod, string> = {
  "meta-tag":
    "Ainda não achamos o código na página inicial. Confira se a linha está dentro do <head> e se o site já foi publicado.",
  "dns-txt":
    "Ainda não achamos o registro no domínio. Ele pode levar alguns minutos para valer; tente de novo daqui a pouco.",
};

const FAILURE_MESSAGES: Record<
  Exclude<OwnershipCheckResult, "confirmed" | "code-not-found">,
  string
> = {
  "app-unreachable":
    "Não conseguimos abrir o seu app agora. Confira se ele está no ar e tente de novo.",
  "redirected-elsewhere":
    "A página inicial leva para outro site. Coloque o código no próprio endereço do app.",
  "domain-unreachable": "Não conseguimos consultar o domínio agora. Tente de novo daqui a pouco.",
  "invalid-request": OWNERSHIP_CHECK_ERRORS.appNotFound,
};

/** Explica o resultado da conferência em português simples. */
export function toOwnershipCheckState(
  result: OwnershipCheckResult,
  method: SiteOwnershipMethod,
): OwnershipCheckState {
  if (result === "confirmed") return CONFIRMED_STATE;
  const message =
    result === "code-not-found" ? NOT_FOUND_MESSAGES[method] : FAILURE_MESSAGES[result];
  return { status: "failed", message };
}

export function failedState(message: string): OwnershipCheckState {
  return { status: "failed", message };
}
