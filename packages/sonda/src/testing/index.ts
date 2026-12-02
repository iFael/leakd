import type { WebClient } from "@leakd/motor";

import { createWebClientWithPolicy } from "../client/create-web-client";
import type { WebLimits } from "../client/settings";
import { DEFAULT_WEB_LIMITS } from "../client/settings";

const LAB_ADDRESSES = new Set(["127.0.0.1", "::1"]);

/**
 * Cliente do laboratório de testes: igual ao de verdade, mas só enxerga a
 * própria máquina, onde rodam os sites de exemplo. O lint proíbe usar este
 * arquivo fora dos testes.
 */
export function createLabWebClient(limits: WebLimits = DEFAULT_WEB_LIMITS): WebClient {
  return createWebClientWithPolicy({
    limits,
    isAddressAllowed: (address) => LAB_ADDRESSES.has(address),
    // Os sites do laboratório sobem em portas sorteadas.
    isPortAllowed: () => true,
  });
}
