import type { Account } from "@leakd/dados";
import type { Result } from "@leakd/motor";

import { ROUTES } from "@/shared/routes/routes";

/** A tela de boas-vindas, guardando para onde a pessoa ia depois. */
export function welcomePath(destination: string): string {
  return `${ROUTES.welcome}?${new URLSearchParams({ voltar: destination }).toString()}`;
}

/**
 * No primeiro acesso, a pessoa passa pelas boas-vindas antes de seguir.
 * Se a conta não pôde ser lida, segue direto: as boas-vindas nunca travam o login.
 */
export function firstAccessPath(destination: string, account: Result<Account>): string {
  if (account.isSuccess && !account.value.hasSeenWelcome) {
    return welcomePath(destination);
  }
  return destination;
}
