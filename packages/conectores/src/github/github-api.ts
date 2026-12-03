import type { ConnectorResult } from "../contract/connector";
import type { PlatformHttp, PlatformMethod } from "../http/platform-http";
import { describeStatus } from "../http/api-fields";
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
