import "server-only";

import type { Connector } from "@leakd/conectores";

/**
 * Os conectores que o site usa, um por plataforma. Cada um lê as próprias chaves do
 * servidor; uma plataforma sem conector aqui não aparece para ligar.
 */
export function getConnectors(): readonly Connector[] {
  return [];
}
