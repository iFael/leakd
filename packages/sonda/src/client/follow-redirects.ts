import type { ReadOnlyMethod, WebFailure, WebRequest, WebResponse } from "@leakd/motor";

import { parseTargetUrl } from "../address/parse-target-url";
import type { ClientSettings } from "./settings";
import { LEAKD_USER_AGENT } from "./settings";
import type { HopResponse } from "./send-request";
import { sendRequest } from "./send-request";

const REDIRECT_STATUSES = new Set([301, 302, 303, 307, 308]);

interface RedirectJourney {
  readonly request: WebRequest;
  readonly signal: AbortSignal;
  readonly settings: ClientSettings;
  /** Gasta um pedido do limite da análise. Devolve false quando o limite acabou. */
  readonly takeRequest: () => boolean;
}

type JourneyResult =
  | { readonly isSuccess: true; readonly value: WebResponse }
  | { readonly isSuccess: false; readonly reason: WebFailure };

/** Segue os redirecionamentos conferindo cada novo endereço com as mesmas travas. */
export async function followRedirects(journey: RedirectJourney): Promise<JourneyResult> {
  const redirects: string[] = [];
  let method: ReadOnlyMethod = journey.request.method ?? "GET";
  let address = journey.request.url;

  for (let hop = 0; hop <= journey.settings.limits.maximumRedirects; hop += 1) {
    const url = parseTargetUrl(address, journey.settings.isPortAllowed);
    if (!url.isSuccess) return { isSuccess: false, reason: "invalid-address" };
    if (!journey.takeRequest()) return { isSuccess: false, reason: "request-limit-reached" };

    const response = await sendRequest({
      url: url.value,
      method,
      headers: buildHeaders(journey.request, url.value),
      signal: journey.signal,
      isAddressAllowed: journey.settings.isAddressAllowed,
      maximumBodyBytes: journey.settings.limits.maximumBodyBytes,
      trustedCertificates: journey.settings.trustedCertificates,
    });
    if (!response.isSuccess) return response;

    const nextAddress = findNextAddress(response.value, url.value);
    if (nextAddress === undefined) {
      return { isSuccess: true, value: toWebResponse(response.value, url.value, redirects) };
    }
    redirects.push(url.value.href);
    address = nextAddress;
    if (response.value.status === 303) method = "GET";
  }
  return { isSuccess: false, reason: "too-many-redirects" };
}

function findNextAddress(response: HopResponse, current: URL): string | undefined {
  if (!REDIRECT_STATUSES.has(response.status) || response.location === undefined) return undefined;
  return URL.canParse(response.location, current) ? new URL(response.location, current).href : "";
}

/**
 * Cabeçalhos extras (como a chave pública de um banco) só vão para o endereço
 * original. Se um redirecionamento levar para outro site, eles ficam para trás.
 */
function buildHeaders(request: WebRequest, url: URL): Record<string, string> {
  const isOriginalSite = new URL(request.url).origin === url.origin;
  return {
    ...(isOriginalSite ? request.headers : {}),
    "user-agent": LEAKD_USER_AGENT,
    "accept-encoding": "gzip, br, deflate",
  };
}

function toWebResponse(response: HopResponse, url: URL, redirects: string[]): WebResponse {
  return {
    url: url.href,
    status: response.status,
    headers: response.headers,
    cookies: response.cookies,
    body: response.body,
    redirects,
    ...(response.certificate === undefined ? {} : { certificate: response.certificate }),
  };
}
