import type { Connector, PlatformSession } from "../contract/connector";
import { createSupabaseConnector } from "./supabase-connector";
import type { SupabaseOAuthSettings } from "./supabase-settings";

export const SETTINGS: SupabaseOAuthSettings = {
  clientId: "cliente-de-teste",
  clientSecret: "segredo-de-teste",
  redirectUri: "https://leakd.test/conectar/supabase/retorno",
};

export interface Call {
  readonly method: string;
  readonly url: string;
  readonly headers: Record<string, string>;
  readonly body: string | undefined;
}

export type Route = (call: Call) => Response | undefined;

export interface FakeSupabase {
  readonly calls: Call[];
  readonly connector: Connector<"supabase">;
}

export function fakeSupabase(...routes: Route[]): FakeSupabase {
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
  return { calls, connector: createSupabaseConnector(SETTINGS, { fetchPage }) };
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

export function callTo(calls: readonly Call[], path: string): Call | undefined {
  return calls.find((call) => new URL(call.url).pathname === path);
}

export const signal = new AbortController().signal;
export const CALLBACK = new Map([
  ["code", "codigo-da-volta"],
  ["state", "estado"],
]);
export const TOKENS = { access_token: "acesso-curto", refresh_token: "renovacao-1" };
export const GRANT = {
  externalAccountId: "org-ana",
  accountLabel: "Org da Ana",
  access: "renovacao-1",
};
export const REF = "abcdefghijklmnopqrst";

export const issueTokens = on("POST", "/v1/oauth/token", () => json(TOKENS));
export const listProjects = on("GET", "/v1/projects", () =>
  json([
    { ref: REF, name: "Loja" },
    { ref: "NAO-E-UM-NUMERO", name: "Estranho" },
  ]),
);

export async function openSession(
  ...routes: Route[]
): Promise<FakeSupabase & { readonly session: PlatformSession<"supabase"> }> {
  const fake = fakeSupabase(issueTokens, ...routes);
  const session = await fake.connector.openSession(GRANT, signal);
  if (!session.isSuccess) throw new Error(session.reason);
  return { ...fake, session: session.value };
}
