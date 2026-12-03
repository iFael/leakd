import "server-only";

import { findConnector } from "@leakd/conectores";
import type { ConnectorResult, PlatformSession } from "@leakd/conectores";
import type { ConnectionDesk, StoredConnection } from "@leakd/dados/motor";

import { getConnectors } from "@/shared/motor/connectors";

/** Tempo para listar os projetos da conta na plataforma. */
const SESSION_TIME_LIMIT_IN_MS = 30_000;

/**
 * Abre uma conversa com a plataforma de uma conta ligada. Se a plataforma trocar o
 * acesso guardado, o novo é guardado no lugar do antigo antes de seguir.
 */
export async function openPlatformSession(
  connection: StoredConnection,
  desk: ConnectionDesk,
): Promise<ConnectorResult<PlatformSession<StoredConnection["platform"]>>> {
  const connector = findConnector(getConnectors(), connection.platform);
  if (connector === undefined) return { isSuccess: false, reason: "platform-unavailable" };
  const session = await connector.openSession(
    connection,
    AbortSignal.timeout(SESSION_TIME_LIMIT_IN_MS),
  );
  if (!session.isSuccess) return session;
  const { renewedAccess } = session.value;
  if (renewedAccess !== null) {
    const renewed = await desk.renewAccess(connection, renewedAccess);
    if (!renewed.isSuccess) return { isSuccess: false, reason: "platform-unavailable" };
  }
  return session;
}
