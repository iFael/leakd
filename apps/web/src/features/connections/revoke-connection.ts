import "server-only";

import { findConnector } from "@leakd/conectores";
import type { ConnectionDesk, StoredConnection } from "@leakd/dados/motor";

import { getConnectors } from "@/shared/motor/connectors";
import { getConnectionDesk } from "@/shared/motor/motor-services";

/** Tempo para a plataforma confirmar que tirou o acesso do Leakd. */
const REVOKE_TIME_LIMIT_IN_MS = 15_000;

/** Como terminou o desligamento de uma conta. */
export type RevokeOutcome = "revoked" | "removed-only" | "failed";

/**
 * Tira o acesso do Leakd na plataforma e apaga a conta ligada. Se a plataforma não
 * confirmar, a conta é apagada mesmo assim (o acesso guardado some junto), e a pessoa
 * é avisada para conferir na plataforma.
 */
export async function revokeConnection(
  connection: StoredConnection,
  desk: ConnectionDesk,
): Promise<RevokeOutcome> {
  const connector = findConnector(getConnectors(), connection.platform);
  const revoked =
    connector === undefined
      ? undefined
      : await connector
          .disconnect(connection, AbortSignal.timeout(REVOKE_TIME_LIMIT_IN_MS))
          .catch(() => undefined);
  const removed = await desk.removeConnection(connection.ownerId, connection.id);
  if (!removed.isSuccess) return "failed";
  // Acesso já tirado pela pessoa direto na plataforma também conta como desligado.
  const isRevoked = revoked?.isSuccess === true || revoked?.reason === "access-revoked";
  return isRevoked ? "revoked" : "removed-only";
}

/**
 * Tira o acesso do Leakd em todas as plataformas da pessoa, antes de excluir a conta.
 * É o melhor esforço: a exclusão segue mesmo se uma plataforma não responder, porque
 * apagar a conta apaga junto todo acesso guardado.
 */
export async function revokeAllConnections(
  ownerId: string,
  desk: ConnectionDesk | undefined = getConnectionDesk(),
): Promise<void> {
  if (desk === undefined) return;
  const listed = await desk.listConnections(ownerId);
  if (!listed.isSuccess) return;
  for (const connection of listed.value) await revokeConnection(connection, desk);
}
