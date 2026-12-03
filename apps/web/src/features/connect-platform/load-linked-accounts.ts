import "server-only";

import { loadConnections } from "@/features/settings/load-account";

import type { LinkedAccount } from "./connect-platform-screen";

/** As contas que a pessoa já ligou nesta plataforma. Sem elas, a tela só oferece autorizar. */
export async function loadLinkedAccounts(connectorId: string): Promise<readonly LinkedAccount[]> {
  const connections = (await loadConnections()) ?? [];
  return connections
    .filter((connection) => connection.platform === connectorId)
    .map((connection) => ({
      connectionId: connection.id,
      accountLabel: connection.accountLabel,
    }));
}
