import type { DnsClient } from "../dns/dns-client";
import { fail, succeed } from "../result/result";
import type { WebClient, WebResponse } from "../web/web-client";

/** A resposta combinada. "url" é o endereço final, quando houve redirecionamento. */
export type FakePage = Partial<WebResponse>;

/** Um cliente de internet de mentira, que responde só aos endereços combinados. */
export function createFakeWebClient(pages: Readonly<Record<string, FakePage>>): {
  readonly client: WebClient;
  readonly visited: string[];
} {
  const visited: string[] = [];
  const client: WebClient = {
    fetch: (request) => {
      visited.push(request.url);
      const page = pages[request.url];
      if (page === undefined) return Promise.resolve(fail("unreachable"));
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
