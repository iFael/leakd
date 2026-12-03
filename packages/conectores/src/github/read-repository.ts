import type { CodeChange, CodeSource } from "@leakd/motor";

import type { ConnectorResult } from "../contract/connector";
import type { CodeLimits } from "../code/read-tarball";
import { readTarball } from "../code/read-tarball";
import type { PlatformHttp } from "../http/platform-http";
import { callGitHub, describeStatus, readList, readString } from "./github-api";
import { GITHUB_API } from "./github-settings";

/** Quantas mudanças recentes do histórico entram na análise. */
const RECENT_CHANGES = 10;
/** Linhas acrescentadas por arquivo, em cada mudança, que entram na análise. */
const MAXIMUM_ADDED_LINES = 2000;
const REPOSITORY_ID = /^[0-9]{1,20}$/;

/** Os dois clientes da leitura: o comum, e o do download do código, com limite maior. */
export interface RepositoryHttp {
  readonly api: PlatformHttp;
  readonly download: PlatformHttp;
}

/** Lê o código atual e as mudanças recentes de um repositório, só na memória. */
export async function readRepository(
  http: RepositoryHttp,
  token: string,
  repositoryId: string,
  limits: CodeLimits,
  signal: AbortSignal,
): Promise<ConnectorResult<CodeSource>> {
  if (!REPOSITORY_ID.test(repositoryId)) return { isSuccess: false, reason: "project-not-found" };
  const call = (path: string) =>
    callGitHub(http.api, { path, authorization: `Bearer ${token}` }, signal);
  const repository = await call(`/repositories/${repositoryId}`);
  if (!repository.isSuccess) return repository;
  const label = readString(repository.value, "full_name");
  const branch = readString(repository.value, "default_branch");
  if (label === undefined || branch === undefined) {
    return { isSuccess: false, reason: "unexpected-response" };
  }
  const code = await downloadCode(http.download, token, repositoryId, branch, limits, signal);
  if (!code.isSuccess) return code;
  const changes = await readRecentChanges(call, repositoryId, branch);
  if (!changes.isSuccess) return changes;
  return {
    isSuccess: true,
    value: { projectLabel: label, ...code.value, recentChanges: changes.value },
  };
}

async function downloadCode(
  download: PlatformHttp,
  token: string,
  repositoryId: string,
  branch: string,
  limits: CodeLimits,
  signal: AbortSignal,
): Promise<ConnectorResult<Pick<CodeSource, "files" | "skippedFiles">>> {
  const answer = await download(
    {
      url: `${GITHUB_API}/repositories/${repositoryId}/tarball/${encodeURIComponent(branch)}`,
      headers: { authorization: `Bearer ${token}`, "x-github-api-version": "2022-11-28" },
    },
    signal,
  );
  if (!answer.isSuccess) return answer;
  const failure = describeStatus(answer.value.status);
  if (failure !== undefined) return { isSuccess: false, reason: failure };
  const unpacked = readTarball(answer.value.bytes, limits);
  return unpacked === undefined
    ? { isSuccess: false, reason: "too-large" }
    : { isSuccess: true, value: unpacked };
}

type GitHubGet = (path: string) => Promise<ConnectorResult<unknown>>;

async function readRecentChanges(
  call: GitHubGet,
  repositoryId: string,
  branch: string,
): Promise<ConnectorResult<CodeChange[]>> {
  const query = new URLSearchParams({ sha: branch, per_page: String(RECENT_CHANGES) });
  const listed = await call(`/repositories/${repositoryId}/commits?${query.toString()}`);
  if (!listed.isSuccess) return listed;
  const changes: CodeChange[] = [];
  for (const commit of readList(listed.value)) {
    const sha = readString(commit, "sha");
    if (sha === undefined || !/^[0-9a-f]{40}$/.test(sha)) continue;
    const detail = await call(`/repositories/${repositoryId}/commits/${sha}`);
    if (!detail.isSuccess) return detail;
    changes.push(...readList(detail.value, "files").flatMap((file) => toChange(sha, file)));
  }
  return { isSuccess: true, value: changes };
}

function toChange(sha: string, file: unknown): CodeChange[] {
  const path = readString(file, "filename");
  const patch = readString(file, "patch");
  if (path === undefined || patch === undefined) return [];
  const addedLines = patch
    .split("\n")
    .filter((line) => line.startsWith("+") && !line.startsWith("+++"))
    .slice(0, MAXIMUM_ADDED_LINES)
    .map((line) => line.slice(1));
  return addedLines.length === 0 ? [] : [{ changeId: sha.slice(0, 7), path, addedLines }];
}
