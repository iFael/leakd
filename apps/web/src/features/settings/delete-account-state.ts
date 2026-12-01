/** A palavra que a pessoa digita para confirmar que quer mesmo excluir a conta. */
export const DELETE_CONFIRMATION_WORD = "EXCLUIR";

export interface DeleteAccountState {
  readonly errorMessage?: string;
}

export const INITIAL_DELETE_ACCOUNT_STATE: DeleteAccountState = {};

export const DELETE_ACCOUNT_ERRORS = {
  notConfirmed: `Digite ${DELETE_CONFIRMATION_WORD} para confirmar.`,
  unavailable: "Não foi possível excluir agora. Nada foi apagado. Tente de novo daqui a pouco.",
} as const;

/** Confere se a pessoa digitou a palavra de confirmação (sem ligar para maiúsculas e espaços). */
export function isDeleteConfirmed(formData: FormData): boolean {
  const value = formData.get("confirmacao");
  return typeof value === "string" && value.trim().toUpperCase() === DELETE_CONFIRMATION_WORD;
}
