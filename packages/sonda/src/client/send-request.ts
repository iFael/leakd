import type { IncomingMessage } from "node:http";
import { request as httpRequest } from "node:http";
import { request as httpsRequest } from "node:https";
import { isIP } from "node:net";

import type { ReadOnlyMethod, WebFailure } from "@leakd/motor";

import type { AddressPolicy } from "./guarded-lookup";
import { BLOCKED_ADDRESS_ERROR_CODE, createGuardedLookup } from "./guarded-lookup";
import { readBody } from "./read-body";

export interface HopRequest {
  readonly url: URL;
  readonly method: ReadOnlyMethod;
  readonly headers: Readonly<Record<string, string>>;
  readonly signal: AbortSignal;
  readonly isAddressAllowed: AddressPolicy;
  readonly maximumBodyBytes: number;
}

export interface HopResponse {
  readonly status: number;
  readonly headers: Readonly<Record<string, string>>;
  readonly cookies: readonly string[];
  readonly location: string | undefined;
  readonly body: string;
}

export type HopResult =
  | { readonly isSuccess: true; readonly value: HopResponse }
  | { readonly isSuccess: false; readonly reason: WebFailure };

/** Faz um único pedido, sem seguir redirecionamentos. */
export async function sendRequest(hop: HopRequest): Promise<HopResult> {
  const literalAddress = hop.url.hostname.replace(/^\[|\]$/g, "");
  if (isIP(literalAddress) !== 0 && !hop.isAddressAllowed(literalAddress)) {
    return { isSuccess: false, reason: "blocked-address" };
  }
  try {
    const response = await openResponse(hop);
    const body = await readBody(response, hop);
    if (!body.isSuccess) return body;
    return { isSuccess: true, value: toHopResponse(response, body.value) };
  } catch (error) {
    return { isSuccess: false, reason: describeFailure(error, hop.signal) };
  }
}

function openResponse(hop: HopRequest): Promise<IncomingMessage> {
  const send = hop.url.protocol === "https:" ? httpsRequest : httpRequest;
  return new Promise((resolve, reject) => {
    const request = send(hop.url, {
      method: hop.method,
      headers: hop.headers,
      signal: hop.signal,
      lookup: createGuardedLookup(hop.isAddressAllowed),
      // Sem conexões reaproveitadas: cada pedido confere o endereço de novo.
      agent: false,
    });
    request.once("response", resolve);
    request.once("error", reject);
    request.end();
  });
}

function toHopResponse(response: IncomingMessage, body: string): HopResponse {
  const headers: Record<string, string> = {};
  for (const [name, value] of Object.entries(response.headers)) {
    // O Node já junta cabeçalhos repetidos por vírgula; só os cookies vêm em lista.
    if (typeof value === "string") headers[name] = value;
  }
  return {
    status: response.statusCode ?? 0,
    headers,
    cookies: response.headers["set-cookie"] ?? [],
    location: response.headers.location,
    body,
  };
}

function describeFailure(error: unknown, signal: AbortSignal): WebFailure {
  if (signal.aborted) return "time-limit-reached";
  const code = error instanceof Error && "code" in error ? error.code : undefined;
  if (code === BLOCKED_ADDRESS_ERROR_CODE) return "blocked-address";
  return "unreachable";
}
