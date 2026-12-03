import type { WebClient } from "@leakd/motor";

import { createWebClientWithPolicy } from "../client/create-web-client";
import type { WebLimits } from "../client/settings";
import { DEFAULT_WEB_LIMITS } from "../client/settings";

const LAB_ADDRESSES = new Set(["127.0.0.1", "::1"]);

export interface LabClientOptions {
  readonly limits?: WebLimits;
  /** O certificado dos sites de exemplo que abrem com HTTPS. */
  readonly trustedCertificates?: readonly string[];
}

/**
 * Cliente do laboratório de testes: igual ao de verdade, mas só enxerga a
 * própria máquina, onde rodam os sites de exemplo. O lint proíbe usar este
 * arquivo fora dos testes.
 */
export function createLabWebClient(options: LabClientOptions = {}): WebClient {
  return createWebClientWithPolicy({
    limits: options.limits ?? DEFAULT_WEB_LIMITS,
    isAddressAllowed: (address) => LAB_ADDRESSES.has(address),
    // Os sites do laboratório sobem em portas sorteadas.
    isPortAllowed: () => true,
    ...(options.trustedCertificates === undefined
      ? {}
      : { trustedCertificates: options.trustedCertificates }),
  });
}
