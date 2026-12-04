import type { CheckContext } from "../../check/check";
import type { InconclusiveReason } from "../../check/check-outcome";
import { BLOCKED_BY_APP, isBotChallenge } from "../../web/bot-challenge";
import type { WebResponse } from "../../web/web-client";

/** Só o começo do arquivo é lido: basta para confirmar o que ele é. */
export const PROBE_RANGE_HEADER = { range: "bytes=0-65535" } as const;

/** O que se soube de um caminho pedido ao site. */
export type ProbeResult =
  | { readonly status: "found"; readonly response: WebResponse }
  | { readonly status: "absent" }
  /** Não deu para saber: o pedido não terminou. Nunca conta como "não existe". */
  | { readonly status: "unknown"; readonly reason: InconclusiveReason };

/**
 * Pede um caminho do próprio site, só lendo o começo. "found" só quando a
 * resposta é um arquivo de verdade e ficou no mesmo site.
 */
export async function probePath(context: CheckContext, path: string): Promise<ProbeResult> {
  const origin = new URL(context.site.url).origin;
  const url = new URL(path, origin).href;
  const response = await context.web.fetch({ url, headers: PROBE_RANGE_HEADER }, context.signal);
  if (!response.isSuccess)
    return { status: "unknown", reason: toInconclusiveReason(response.reason) };
  // A proteção contra robôs respondeu no lugar do app: não dá para dizer que não existe.
  if (isBotChallenge(response.value)) return { status: "unknown", reason: BLOCKED_BY_APP };
  const isSameSite = new URL(response.value.url).origin === origin;
  const isFile = response.value.status === 200 || response.value.status === 206;
  return isSameSite && isFile
    ? { status: "found", response: response.value }
    : { status: "absent" };
}

/** Por que um pedido não terminou, nas palavras do resultado da verificação. */
export function toInconclusiveReason(failure: string): InconclusiveReason {
  switch (failure) {
    case "time-limit-reached":
    case "request-limit-reached":
    case "response-too-large":
    case BLOCKED_BY_APP:
      return failure;
    default:
      return "app-unreachable";
  }
}
