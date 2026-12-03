import type { Connector } from "../contract/connector";
import type { PlatformId } from "../contract/platform";

/** O conector de uma plataforma, entre os que o servidor montou. */
export function findConnector(
  connectors: readonly Connector[],
  platform: PlatformId,
): Connector | undefined {
  return connectors.find((connector) => connector.id === platform);
}
