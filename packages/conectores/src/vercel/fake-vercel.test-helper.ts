import type { Connector, PlatformSession } from "../contract/connector";
import { createVercelConnector } from "./vercel-connector";
import type { VercelIntegrationSettings } from "./vercel-settings";

export const SETTINGS: VercelIntegrationSettings = {
  slug: "leakd",
  clientId: "oac_teste",
  clientSecret: "segredo-de-teste",
  redirectUri: "https://leakd.test/conectar/vercel/retorno",
};

export interface Call {
  readonly method: string;
  readonly url: string;
  readonly headers: Record<string, string>;
  readonly body: string | undefined;
}

export type Route = (call: Call) => Response | undefined;

export interface FakeVercel {
  readonly calls: Call[];
  readonly connector: Connector<"vercel">;
}

export function fakeVercel(...routes: Route[]): FakeVercel {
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
  return { calls, connector: createVercelConnector(SETTINGS, { fetchPage }) };
}

export function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status });
}

export function on(method: string, path: string, answer: () => Response): Route {
  return (call) => {
    const { pathname } = new URL(call.url);
    return call.method === method && pathname === path ? answer() : undefined;
  };
}

export function formOf(call: Call | undefined): Record<string, string> {
  return Object.fromEntries(new URLSearchParams(call?.body ?? ""));
}

export const signal = new AbortController().signal;
export const CALLBACK = new Map([
  ["code", "codigo-da-volta"],
  ["configurationId", "icfg_123"],
  ["teamId", "team_1"],
  ["state", "estado"],
]);
export const TOKEN = {
  access_token: "acesso-de-1-hora",
  installation_id: "icfg_123",
  team_id: "team_1",
};
export const GRANT = { externalAccountId: "icfg_123", accountLabel: "Time da Ana", access: null };

export const issueToken = on("POST", "/v2/oauth/access_token", () => json(TOKEN));

export const PROJECT = {
  id: "prj_1",
  name: "loja",
  publicSource: false,
  ssoProtection: { deploymentType: "all_except_custom_domains" },
  passwordProtection: null,
  link: { type: "github", repoId: 987, repo: "loja", org: "ana" },
};

export const DOMAINS = {
  domains: [
    { name: "Loja.com.br", verified: true },
    { name: "loja.vercel.app", verified: true },
    { name: "nao-confirmado.com", verified: false },
  ],
  pagination: { next: null },
};

export async function openSession(
  ...routes: Route[]
): Promise<FakeVercel & { readonly session: PlatformSession<"vercel"> }> {
  const fake = fakeVercel(issueToken, ...routes);
  const session = await fake.connector.openSession(GRANT, signal);
  if (!session.isSuccess) throw new Error(session.reason);
  return { ...fake, session: session.value };
}
