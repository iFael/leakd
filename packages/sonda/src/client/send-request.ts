import type { IncomingMessage } from "node:http";
import { request as httpRequest } from "node:http";
import { request as httpsRequest } from "node:https";
import { isIP } from "node:net";
import type { PeerCertificate } from "node:tls";
import { TLSSocket } from "node:tls";

import type { CertificateDates, ReadOnlyMethod, WebFailure } from "@leakd/motor";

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
  readonly trustedCertificates: readonly string[] | undefined;
}

export interface HopResponse {
  readonly status: number;
  readonly headers: Readonly<Record<string, string>>;
  readonly cookies: readonly string[];
  readonly location: string | undefined;
  readonly body: string;
  /** De quando a quando vale o certificado, só em conexão segura. */
  readonly certificate: CertificateDates | undefined;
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
    // Lido antes do corpo: depois de baixar tudo, o site pode já ter fechado a conexão.
    const certificate = readCertificateDates(response.socket);
    const body = await readBody(response, hop);
    if (!body.isSuccess) return body;
    return { isSuccess: true, value: toHopResponse(response, body.value, certificate) };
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
      ...(hop.trustedCertificates === undefined ? {} : { ca: [...hop.trustedCertificates] }),
    });
    request.once("response", resolve);
    request.once("error", reject);
    request.end();
  });
}

function toHopResponse(
  response: IncomingMessage,
  body: string,
  certificate: CertificateDates | undefined,
): HopResponse {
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
    certificate,
  };
}

/** As datas do certificado do site, quando a conexão é segura. */
export function readCertificateDates(socket: unknown): CertificateDates | undefined {
  if (!(socket instanceof TLSSocket)) return undefined;
  // Uma conexão já fechada não tem mais o certificado: devolve nulo em vez dele.
  const certificate = socket.getPeerCertificate() as PeerCertificate | null;
  if (certificate === null) return undefined;
  const validFrom = toIsoDate(certificate.valid_from);
  const expiresAt = toIsoDate(certificate.valid_to);
  return validFrom === undefined || expiresAt === undefined ? undefined : { validFrom, expiresAt };
}

function toIsoDate(value: unknown): string | undefined {
  if (typeof value !== "string" || value === "") return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

/** Erros do Node que dizem que o certificado do site não é confiável. */
const CERTIFICATE_ERROR_CODES = new Set([
  "CERT_HAS_EXPIRED",
  "CERT_NOT_YET_VALID",
  "DEPTH_ZERO_SELF_SIGNED_CERT",
  "SELF_SIGNED_CERT_IN_CHAIN",
  "UNABLE_TO_VERIFY_LEAF_SIGNATURE",
  "UNABLE_TO_GET_ISSUER_CERT_LOCALLY",
  "ERR_TLS_CERT_ALTNAME_INVALID",
  "CERT_REVOKED",
]);

export function describeFailure(error: unknown, signal: AbortSignal): WebFailure {
  if (signal.aborted) return "time-limit-reached";
  const code = error instanceof Error && "code" in error ? error.code : undefined;
  if (code === BLOCKED_ADDRESS_ERROR_CODE) return "blocked-address";
  if (typeof code === "string" && CERTIFICATE_ERROR_CODES.has(code)) return "invalid-certificate";
  return "unreachable";
}
