import type { DnsClient, DnsRecordType } from "../dns/dns-client";
import { fail, succeed } from "../result/result";
import type { WebClient, WebFailure, WebResponse } from "../web/web-client";

/** A resposta combinada. "url" é o endereço final, quando houve redirecionamento. */
export type FakePage = Partial<WebResponse>;

/** Um pedido que falha por um motivo combinado. */
export interface FakeFailure {
  readonly failure: WebFailure;
}

/** Um cliente de internet de mentira, que responde só aos endereços combinados. */
export function createFakeWebClient(pages: Readonly<Record<string, FakePage | FakeFailure>>): {
  readonly client: WebClient;
  readonly visited: string[];
} {
  const visited: string[] = [];
  const client: WebClient = {
    fetch: (request) => {
      visited.push(request.url);
      const page = pages[request.url];
      if (page === undefined) return Promise.resolve(fail("unreachable"));
      if ("failure" in page) return Promise.resolve(fail(page.failure));
      return Promise.resolve(
        succeed({
          url: request.url,
          status: 200,
          headers: {},
          cookies: [],
          body: "",
          redirects: [],
          ...page,
        }),
      );
    },
  };
  return { client, visited };
}

/** Um DNS de mentira: devolve os apelidos combinados ou "nome não encontrado". */
export function createFakeDnsClient(
  aliases: Readonly<Record<string, readonly string[]>>,
): DnsClient {
  return {
    resolve: (name) => {
      const records = aliases[name];
      return Promise.resolve(records === undefined ? fail("name-not-found") : succeed(records));
    },
  };
}

/** Um DNS de mentira com registros por nome e tipo, como { "app.example TXT": [...] }. */
export function createFakeDnsRecords(
  records: Readonly<Record<`${string} ${DnsRecordType}`, readonly string[]>>,
  existingNames: readonly string[] = [],
): DnsClient {
  const names = new Set([
    ...existingNames,
    ...Object.keys(records).map((key) => key.split(" ")[0]),
  ]);
  return {
    resolve: (name, type) => {
      if (!names.has(name)) return Promise.resolve(fail("name-not-found"));
      return Promise.resolve(succeed(records[`${name} ${type}`] ?? []));
    },
  };
}
