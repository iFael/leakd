/** O que a tela mostra depois de tentar salvar o nome. */
export type AccountNameState =
  | { readonly outcome: "idle" }
  | { readonly outcome: "saved"; readonly name: string }
  | { readonly outcome: "failed"; readonly errorMessage: string; readonly name: string };

export const INITIAL_ACCOUNT_NAME_STATE: AccountNameState = { outcome: "idle" };

export const ACCOUNT_NAME_ERRORS = {
  unavailable: "Não foi possível salvar agora. Tente de novo daqui a pouco.",
} as const;

/** O nome digitado no formulário, ou texto vazio. */
export function readName(formData: FormData): string {
  const value = formData.get("nome");
  return typeof value === "string" ? value : "";
}
