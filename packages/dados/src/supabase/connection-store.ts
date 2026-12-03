import type { Result } from "@leakd/motor";

import type { ConnectedPlatform, PlatformConnection } from "../contract/records";
import { CONNECTED_PLATFORMS } from "../contract/records";
import type { ConnectionStore } from "../contract/stores";
import type { LeakdClient } from "./leakd-client";

// Só o que a pessoa pode ver: o acesso guardado nem é pedido (o banco também recusaria).
const CONNECTION_COLUMNS = "id, platform, account_label, created_at";

export const CONNECTION_ERRORS = {
  unavailable: "Não foi possível falar com o banco agora.",
} as const;

const PLATFORMS: ReadonlySet<string> = new Set(CONNECTED_PLATFORMS);

interface ConnectionRow {
  readonly id: string;
  readonly platform: string;
  readonly account_label: string;
  readonly created_at: string;
}

function toConnection(row: ConnectionRow): PlatformConnection[] {
  // Plataforma que esta versão não conhece: fica de fora em vez de quebrar a tela.
  if (!PLATFORMS.has(row.platform)) return [];
  return [
    {
      id: row.id,
      platform: row.platform as ConnectedPlatform,
      accountLabel: row.account_label,
      connectedAt: new Date(row.created_at),
    },
  ];
}

/** As contas ligadas de quem entrou, da mais antiga para a mais nova. */
export function createConnectionStore(client: LeakdClient): ConnectionStore {
  return {
    listConnections: async (): Promise<Result<readonly PlatformConnection[]>> => {
      const { data, error } = await client
        .from("platform_connections")
        .select(CONNECTION_COLUMNS)
        .order("created_at", { ascending: true });
      if (error !== null) return { isSuccess: false, reason: CONNECTION_ERRORS.unavailable };
      return { isSuccess: true, value: data.flatMap(toConnection) };
    },
  };
}
