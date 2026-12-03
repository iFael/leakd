import type { ConnectorResult } from "../contract/connector";

/** Pedidos que um conector faz à API da plataforma. `DELETE` só tira o acesso do próprio Leakd. */
export type PlatformMethod = "GET" | "POST" | "DELETE";

export interface PlatformRequest {
  readonly url: string;
  readonly method?: PlatformMethod;
  readonly headers?: Readonly<Record<string, string>>;
  readonly body?: string;
}

export interface PlatformResponse {
  readonly status: number;
  readonly headers: ReadonlyMap<string, string>;
  readonly bytes: Uint8Array;
}

export type PlatformHttp = (
  request: PlatformRequest,
  signal: AbortSignal,
) => Promise<ConnectorResult<PlatformResponse>>;

export interface PlatformHttpSettings {
  /** Os únicos endereços que o conector pode chamar, como "https://api.github.com". */
  readonly allowedOrigins: readonly string[];
  readonly maximumBytes: number;
  readonly timeLimitMs: number;
}

/** Tamanho máximo de uma resposta comum de API. A leitura de código pede um limite maior. */
export const DEFAULT_MAXIMUM_BYTES = 5 * 1024 * 1024;
export const DEFAULT_TIME_LIMIT_MS = 30_000;
const MAXIMUM_REDIRECTS = 3;
const REDIRECT_STATUSES: ReadonlySet<number> = new Set([301, 302, 303, 307, 308]);

/** O tamanho passou do limite: a leitura para no meio e nada do que veio é usado. */
class TooLargeError extends Error {}

/**
 * Cliente das APIs das plataformas. Só fala com os endereços da própria plataforma,
 * inclusive nos redirecionamentos, e corta respostas grandes demais ou demoradas.
 */
export function createPlatformHttp(
  settings: PlatformHttpSettings,
  fetchPage: typeof fetch = fetch,
): PlatformHttp {
  const isAllowed = (url: URL): boolean => settings.allowedOrigins.includes(url.origin);
  return async (request, signal) => {
    const limitedSignal = AbortSignal.any([signal, AbortSignal.timeout(settings.timeLimitMs)]);
    try {
      let url = new URL(request.url);
      for (let hop = 0; hop <= MAXIMUM_REDIRECTS; hop += 1) {
        if (!isAllowed(url)) return { isSuccess: false, reason: "unexpected-response" };
        const response = await fetchPage(url, toInit(request, hop, limitedSignal));
        const location = response.headers.get("location");
        if (!REDIRECT_STATUSES.has(response.status) || location === null) {
          return { isSuccess: true, value: await readResponse(response, settings.maximumBytes) };
        }
        await response.body?.cancel();
        url = new URL(location, url);
      }
      return { isSuccess: false, reason: "unexpected-response" };
    } catch (error) {
      return { isSuccess: false, reason: describeFailure(error, limitedSignal) };
    }
  };
}

function toInit(request: PlatformRequest, hop: number, signal: AbortSignal): RequestInit {
  // Depois de um redirecionamento, o pedido segue sem corpo e sem as credenciais.
  const isFirst = hop === 0;
  return {
    method: isFirst ? (request.method ?? "GET") : "GET",
    headers: { "user-agent": "LeakdBot", ...(isFirst ? request.headers : {}) },
    ...(isFirst && request.body !== undefined ? { body: request.body } : {}),
    redirect: "manual",
    signal,
  };
}

async function readResponse(response: Response, maximumBytes: number): Promise<PlatformResponse> {
  const headers = new Map<string, string>();
  response.headers.forEach((value, name) => headers.set(name.toLowerCase(), value));
  return { status: response.status, headers, bytes: await readLimited(response, maximumBytes) };
}

async function readLimited(response: Response, maximumBytes: number): Promise<Uint8Array> {
  const reader: ReadableStreamDefaultReader<Uint8Array> | undefined = response.body?.getReader();
  if (reader === undefined) return new Uint8Array();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const chunk = await reader.read();
    if (chunk.done) break;
    const value = chunk.value;
    total += value.byteLength;
    if (total > maximumBytes) {
      await reader.cancel();
      throw new TooLargeError();
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return bytes;
}

function describeFailure(
  error: unknown,
  signal: AbortSignal,
): "too-large" | "time-limit-reached" | "platform-unavailable" {
  if (error instanceof TooLargeError) return "too-large";
  return signal.aborted ? "time-limit-reached" : "platform-unavailable";
}

/** O corpo da resposta como JSON, ou nada se não for JSON válido. */
export function readJson(response: PlatformResponse): unknown {
  try {
    return JSON.parse(new TextDecoder().decode(response.bytes)) as unknown;
  } catch {
    return undefined;
  }
}
