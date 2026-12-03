import "server-only";

import { getConnectors } from "@/shared/motor/connectors";

/** O conector de uma plataforma pelo nome que a pessoa conhece, se o Leakd já liga a ela. */
export function findConnectorId(platformName: string): string | undefined {
  return getConnectors().find((connector) => connector.displayName === platformName)?.id;
}
