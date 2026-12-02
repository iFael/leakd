import type { Result } from "../result/result";

/** Os tipos de registro de DNS que o motor consulta. */
export const DNS_RECORD_TYPES = ["A", "AAAA", "CNAME", "TXT", "MX", "NS"] as const;

export type DnsRecordType = (typeof DNS_RECORD_TYPES)[number];

/** Por que uma consulta de DNS não deu resposta. */
export const DNS_FAILURES = [
  "invalid-name",
  "name-not-found",
  "unreachable",
  "time-limit-reached",
  "request-limit-reached",
] as const;

export type DnsFailure = (typeof DNS_FAILURES)[number];

/**
 * A porta do motor para o DNS. Um nome que existe mas não tem registros do
 * tipo pedido volta como sucesso com a lista vazia. Um nome que não existe
 * volta como falha "name-not-found", porque isso importa (subdomínio abandonado).
 */
export interface DnsClient {
  resolve(
    name: string,
    type: DnsRecordType,
    signal: AbortSignal,
  ): Promise<Result<readonly string[]>>;
}
