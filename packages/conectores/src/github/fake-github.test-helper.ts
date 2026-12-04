import { generateKeyPairSync } from "node:crypto";

import { createGitHubConnector } from "./github-connector";
import type { GitHubAppSettings } from "./github-settings";

export const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });

export const SETTINGS: GitHubAppSettings = {
  slug: "leakd",
  clientId: "Iv1.teste",
  clientSecret: "segredo-de-teste",
  privateKey: privateKey.export({ type: "pkcs8", format: "pem" }),
};

export interface Call {
  readonly method: string;
  readonly url: string;
  readonly headers: Record<string, string>;
  readonly body: string | undefined;
}

export type Route = (call: Call) => Response | undefined;

/** Um GitHub de mentira: responde só às rotas combinadas e guarda cada pedido. */
export function fakeGitHub(...routes: Route[]): {
  readonly calls: Call[];
  readonly connector: ReturnType<typeof createGitHubConnector>;
} {
  const calls: Call[] = [];
  const fetchPage = (input: string | URL | Request, init?: RequestInit) => {
    const url = input instanceof URL ? input.href : typeof input === "string" ? input : input.url;
    const call: Call = {
      method: init?.method ?? "GET",
      url,
      headers: (init?.headers ?? {}) as Record<string, string>,
      body: typeof init?.body === "string" ? init.body : undefined,
    };
    calls.push(call);
    const answer = routes.map((route) => route(call)).find((found) => found !== undefined);
    return Promise.resolve(answer ?? new Response("{}", { status: 404 }));
  };
  return { calls, connector: createGitHubConnector(SETTINGS, { fetchPage }) };
}

export function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status });
}

export function on(method: string, path: string, answer: () => Response): Route {
  return (call) => (call.method === method && call.url.endsWith(path) ? answer() : undefined);
}

export const signal = new AbortController().signal;
export const CALLBACK = new Map([
  ["installation_id", "123"],
  ["code", "codigo-da-volta"],
  ["setup_action", "install"],
]);
