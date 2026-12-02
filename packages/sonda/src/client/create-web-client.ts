import type { Result, WebClient, WebRequest, WebResponse } from "@leakd/motor";
import { fail, succeed } from "@leakd/motor";

import { isPublicAddress } from "../address/is-public-address";
import { isStandardWebPort } from "../address/parse-target-url";
import { followRedirects } from "./follow-redirects";
import type { ClientSettings, WebLimits } from "./settings";
import { DEFAULT_WEB_LIMITS } from "./settings";

/**
 * Cria a porta do motor para a internet, com todas as travas. Cada análise usa a
 * sua, porque o limite de pedidos é contado por análise.
 */
export function createWebClient(limits: WebLimits = DEFAULT_WEB_LIMITS): WebClient {
  return createWebClientWithPolicy({
    limits,
    isAddressAllowed: isPublicAddress,
    isPortAllowed: isStandardWebPort,
  });
}

/** Só para o laboratório de testes, que precisa visitar sites na própria máquina. */
export function createWebClientWithPolicy(settings: ClientSettings): WebClient {
  let requestsLeft = settings.limits.maximumRequests;
  const takeRequest = (): boolean => {
    if (requestsLeft <= 0) return false;
    requestsLeft -= 1;
    return true;
  };

  return {
    async fetch(request: WebRequest, signal: AbortSignal): Promise<Result<WebResponse>> {
      const requestSignal = AbortSignal.any([
        signal,
        AbortSignal.timeout(settings.limits.timeLimitPerRequestMs),
      ]);
      const result = await followRedirects({
        request,
        signal: requestSignal,
        settings,
        takeRequest,
      });
      return result.isSuccess ? succeed(result.value) : fail(result.reason);
    },
  };
}
