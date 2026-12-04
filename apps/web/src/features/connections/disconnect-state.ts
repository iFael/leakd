import { platformWords } from "@/shared/platforms/platform-words";

/** O que a tela mostra depois de pedir para desligar uma conta. */
export interface DisconnectState {
  readonly message?: string;
  readonly isError?: boolean;
}

export const INITIAL_DISCONNECT_STATE: DisconnectState = {};

export const DISCONNECT_MESSAGES = {
  removedOnly: (platform: string) => {
    const words = platformWords(platform);
    return `Desligamos no Leakd, mas ${words.the} não confirmou. Para tirar de vez, remova o Leakd nas configurações ${words.of}.`;
  },
  notFound: "Essa conta já não está ligada.",
  unavailable: "Não conseguimos desligar agora. Tente de novo daqui a pouco.",
} as const;
