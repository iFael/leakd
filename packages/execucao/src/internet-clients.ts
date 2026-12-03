import type { AdvisoryClient, DnsClient, WebClient } from "@leakd/motor";
import { createDnsClient, createWebClient } from "@leakd/sonda";

import { createOsvAdvisories } from "./osv-advisories";

export interface InternetClients {
  readonly web: WebClient;
  readonly dns: DnsClient;
  /** A base pública de falhas conhecidas das bibliotecas. */
  readonly advisories: AdvisoryClient;
}

/** Clientes novos a cada conferência: os limites de pedidos valem por conferência. */
export function createInternetClients(): InternetClients {
  return { web: createWebClient(), dns: createDnsClient(), advisories: createOsvAdvisories() };
}
