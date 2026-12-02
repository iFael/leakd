export interface StartProofState {
  readonly errorMessage?: string;
}

export const START_PROOF_ERRORS = {
  invalidAddress: "Digite o endereço do seu app, como meuapp.com.br.",
  unavailable: "Não foi possível guardar o app agora. Tente de novo daqui a pouco.",
} as const;
