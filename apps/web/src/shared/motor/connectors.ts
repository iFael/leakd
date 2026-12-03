import "server-only";

import { connectorsFromEnvironment } from "@leakd/conectores";
import type { Connector } from "@leakd/conectores";

let connectors: readonly Connector[] | undefined;

/**
 * Os conectores que o site usa, um por plataforma, montados com as chaves do servidor.
 * Uma plataforma sem as chaves configuradas fica de fora e não aparece para ligar.
 */
export function getConnectors(): readonly Connector[] {
  connectors ??= connectorsFromEnvironment(process.env, "link-and-read");
  return connectors;
}
