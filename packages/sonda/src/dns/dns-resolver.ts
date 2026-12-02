import { Resolver } from "node:dns/promises";

import type { DnsRecordType } from "@leakd/motor";

/** A parte do resolvedor do Node que o Leakd usa. Separada para os testes não dependerem da internet. */
export interface DnsResolver {
  resolve4(name: string): Promise<string[]>;
  resolve6(name: string): Promise<string[]>;
  resolveCname(name: string): Promise<string[]>;
  resolveNs(name: string): Promise<string[]>;
  resolveMx(name: string): Promise<{ exchange: string; priority: number }[]>;
  resolveTxt(name: string): Promise<string[][]>;
  cancel(): void;
}

export type CreateResolver = (timeLimitMs: number) => DnsResolver;

/** Cada consulta usa um resolvedor novo, com tempo máximo e só uma nova tentativa. */
export const createSystemResolver: CreateResolver = (timeLimitMs) =>
  new Resolver({ timeout: timeLimitMs, tries: 2 });

/** Lê os registros de um tipo, sempre como uma lista de textos. */
export async function readRecords(
  resolver: DnsResolver,
  name: string,
  type: DnsRecordType,
): Promise<readonly string[]> {
  switch (type) {
    case "A":
      return resolver.resolve4(name);
    case "AAAA":
      return resolver.resolve6(name);
    case "CNAME":
      return resolver.resolveCname(name);
    case "NS":
      return resolver.resolveNs(name);
    case "MX":
      return (await resolver.resolveMx(name)).map((record) => record.exchange);
    case "TXT":
      // Um registro TXT longo vem em pedaços; juntos formam o texto original.
      return (await resolver.resolveTxt(name)).map((chunks) => chunks.join(""));
  }
}
