import type { DnsClient, DnsFailure, DnsRecordType, Result } from "@leakd/motor";
import { fail, succeed } from "@leakd/motor";

import { normalizeDnsName } from "./dns-name";
import type { CreateResolver } from "./dns-resolver";
import { createSystemResolver, readRecords } from "./dns-resolver";

export interface DnsLimits {
  readonly timeLimitPerQueryMs: number;
  /** Quantas consultas uma análise inteira pode fazer. */
  readonly maximumQueries: number;
}

export const DEFAULT_DNS_LIMITS: DnsLimits = {
  timeLimitPerQueryMs: 5_000,
  maximumQueries: 60,
};

/** O nome existe, mas não tem registro do tipo pedido: a resposta é uma lista vazia. */
const NO_RECORDS_CODES = new Set(["ENODATA"]);
const NAME_NOT_FOUND_CODES = new Set(["ENOTFOUND"]);
const TIMEOUT_CODES = new Set(["ETIMEOUT", "ECANCELLED"]);

/** O cliente de DNS do Leakd: só consulta, recusa nomes internos e tem limite de consultas. */
export function createDnsClient(
  limits: DnsLimits = DEFAULT_DNS_LIMITS,
  createResolver: CreateResolver = createSystemResolver,
): DnsClient {
  let queriesLeft = limits.maximumQueries;
  return {
    resolve: (name, type, signal) => {
      const normalized = normalizeDnsName(name);
      if (normalized === undefined) return Promise.resolve(fail("invalid-name"));
      if (signal.aborted) return Promise.resolve(fail("time-limit-reached"));
      if (queriesLeft <= 0) return Promise.resolve(fail("request-limit-reached"));
      queriesLeft -= 1;
      const resolver = createResolver(limits.timeLimitPerQueryMs);
      return queryRecords({ resolver, name: normalized, type, signal });
    },
  };
}

interface Query {
  readonly resolver: ReturnType<CreateResolver>;
  readonly name: string;
  readonly type: DnsRecordType;
  readonly signal: AbortSignal;
}

async function queryRecords(query: Query): Promise<Result<readonly string[]>> {
  const cancel = (): void => {
    query.resolver.cancel();
  };
  query.signal.addEventListener("abort", cancel, { once: true });
  try {
    return succeed(await readRecords(query.resolver, query.name, query.type));
  } catch (error) {
    const code = error instanceof Error && "code" in error ? error.code : undefined;
    if (!query.signal.aborted && typeof code === "string" && NO_RECORDS_CODES.has(code)) {
      return succeed([]);
    }
    return fail(describeDnsFailure(code, query.signal));
  } finally {
    query.signal.removeEventListener("abort", cancel);
  }
}

function describeDnsFailure(code: unknown, signal: AbortSignal): DnsFailure {
  if (signal.aborted) return "time-limit-reached";
  if (typeof code !== "string") return "unreachable";
  if (NAME_NOT_FOUND_CODES.has(code)) return "name-not-found";
  if (TIMEOUT_CODES.has(code)) return "time-limit-reached";
  return "unreachable";
}
