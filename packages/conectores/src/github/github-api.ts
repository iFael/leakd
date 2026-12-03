import type { ConnectorResult } from "../contract/connector";
import type { ConnectorFailure } from "../contract/connector-failure";
import type { PlatformHttp, PlatformMethod } from "../http/platform-http";
import { readJson } from "../http/platform-http";
import { GITHUB_API } from "./github-settings";

/** Um pedido à API do GitHub, com o acesso de quem pede. */
export interface GitHubCall {
  readonly path: string;
  readonly authorization: string;
  readonly method?: PlatformMethod;
  readonly body?: unknown;
}

/** Chama a API do GitHub e devolve o JSON, ou o motivo conhecido da falha. */
export async function callGitHub(
  http: PlatformHttp,
  call: GitHubCall,
  signal: AbortSignal,
): Promise<ConnectorResult<unknown>> {
  const answer = await http(
    {
      url: `${GITHUB_API}${call.path}`,
      method: call.method ?? "GET",
      headers: {
        accept: "application/vnd.github+json",
        authorization: call.authorization,
        "x-github-api-version": "2022-11-28",
        ...(call.body === undefined ? {} : { "content-type": "application/json" }),
      },
      ...(call.body === undefined ? {} : { body: JSON.stringify(call.body) }),
    },
    signal,
  );
  if (!answer.isSuccess) return answer;
  const failure = describeStatus(answer.value.status);
  if (failure !== undefined) return { isSuccess: false, reason: failure };
  return { isSuccess: true, value: readJson(answer.value) ?? null };
}

/** O que cada resposta de erro do GitHub quer dizer para o Leakd. */
export function describeStatus(status: number): ConnectorFailure | undefined {
  if (status >= 200 && status < 300) return undefined;
  if (status === 401) return "access-revoked";
  if (status === 403) return "authorization-refused";
  if (status === 404) return "project-not-found";
  if (status >= 500) return "platform-unavailable";
  return "unexpected-response";
}

/** Lê um campo de texto de uma resposta desconhecida, sem confiar no formato. */
export function readString(value: unknown, field: string): string | undefined {
  if (typeof value !== "object" || value === null || !(field in value)) return undefined;
  const found: unknown = (value as Record<string, unknown>)[field];
  if (typeof found === "number" && Number.isSafeInteger(found)) return String(found);
  return typeof found === "string" ? found : undefined;
}

/** Lê um campo de lista de uma resposta desconhecida. */
export function readList(value: unknown, field?: string): readonly unknown[] {
  const list: unknown =
    field === undefined
      ? value
      : typeof value === "object" && value !== null
        ? (value as Record<string, unknown>)[field]
        : undefined;
  return Array.isArray(list) ? (list as unknown[]) : [];
}
