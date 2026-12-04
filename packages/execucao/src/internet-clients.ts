import type { AdvisoryClient, BrowserClient, DnsClient, WebClient } from "@leakd/motor";
import { refuseBotChallenges } from "@leakd/motor";
import { createBrowserClient } from "@leakd/navegador";
import { createDnsClient, createWebClient, DEFAULT_WEB_LIMITS } from "@leakd/sonda";

import { createOsvAdvisories } from "./osv-advisories";

/**
 * O navegador busca os scripts e dados de cada página: tem uma conta de pedidos só dele,
 * para não gastar os pedidos das outras verificações.
 */
const BROWSER_MAXIMUM_REQUESTS = 200;

export interface InternetClients {
  readonly web: WebClient;
  readonly dns: DnsClient;
  /** A base pública de falhas conhecidas das bibliotecas. */
  readonly advisories: AdvisoryClient;
  /** Um navegador de verdade, preso à sonda, para ver o app como o visitante vê. */
  readonly browser: BrowserClient;
}

/** Clientes novos a cada conferência: os limites de pedidos valem por conferência. */
export function createInternetClients(): InternetClients {
  // Um desafio da proteção contra robôs não é a página do app: o navegador não o lê.
  const browserWeb = refuseBotChallenges(
    createWebClient({ ...DEFAULT_WEB_LIMITS, maximumRequests: BROWSER_MAXIMUM_REQUESTS }),
  );
  return {
    web: createWebClient(),
    dns: createDnsClient(),
    advisories: createOsvAdvisories(),
    browser: createBrowserClient({ web: browserWeb }),
  };
}
