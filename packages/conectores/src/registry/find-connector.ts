import type { Result } from "@leakd/motor";

import type { Connector } from "../contract/connector";

export function findConnector(
  connectors: readonly Connector[],
  connectorId: string,
): Result<Connector> {
  const connector = connectors.find((candidate) => candidate.id === connectorId);
  if (connector === undefined) {
    return { isSuccess: false, reason: `Conector desconhecido: ${connectorId}` };
  }
  return { isSuccess: true, value: connector };
}
