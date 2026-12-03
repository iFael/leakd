import type { DnsClient, WebClient } from "@leakd/motor";
import { createDnsClient, createWebClient } from "@leakd/sonda";

export interface InternetClients {
  readonly web: WebClient;
  readonly dns: DnsClient;
}

/** Clientes novos a cada conferência: os limites de pedidos valem por conferência. */
export function createInternetClients(): InternetClients {
  return { web: createWebClient(), dns: createDnsClient() };
}
