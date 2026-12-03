import type { CodeChange, CodeSource } from "@leakd/motor";

import type { ConnectorResult } from "../contract/connector";
import type { CodeLimits } from "../code/read-tarball";
import { readTarball } from "../code/read-tarball";
import { describeStatus, readList, readString } from "../http/api-fields";
import { callGitHub } from "./github-api";
import type { GitHubHttp } from "./github-context";
import { GITHUB_API } from "./github-settings";

/** Quantas mudanças recentes do histórico entram na análise. */
const RECENT_CHANGES = 10;
/** Linhas acrescentadas por arquivo, em cada mudança, que entram na análise. */
const MAXIMUM_ADDED_LINES = 2000;
const REPOSITORY_ID = /^[0-9]{1,20}$/;
const COMMIT_SHA = /^[0-9a-f]{40}$/;

/** Uma leitura de repositório: os clientes, o acesso de 1 hora, os limites e o sinal de parar. */
export interface RepositoryReader {
  readonly http: GitHubHttp;
  readonly token: string;
  readonly limits: CodeLimits;
  readonly signal: AbortSignal;
}

/** Lê o código atual e as mudanças recentes de um repositório, só na memória. */
export async function readRepository(
  reader: RepositoryReader,
  repositoryId: string,
): Promise<ConnectorResult<CodeSource>> {
  if (!REPOSITORY_ID.test(repositoryId)) return { isSuccess: false, reason: "project-not-found" };
  const call = callerFor(reader);
  const repository = await findRepository(call, repositoryId);
  if (!repository.isSuccess) return repository;
  const { label, branch } = repository.value;
  const code = await downloadCode(
    reader,
    `/repositories/${repositoryId}/tarball/${encodeURIComponent(branch)}`,
  );
  if (!code.isSuccess) return code;
  const changes = await readRecentChanges(call, repositoryId, branch);
  if (!changes.isSuccess) return changes;
  return {
    isSuccess: true,
    value: { projectLabel: label, ...code.value, recentChanges: changes.value },
  };
}

/**
 * A versão atual do repositório: a última mudança da branch principal. Muda sempre que
 * o código muda, e serve para o Leakd saber quando analisar de novo.
 */
export async function readCurrentVersion(
  reader: RepositoryReader,
  repositoryId: string,
): Promise<ConnectorResult<string>> {
  if (!REPOSITORY_ID.test(repositoryId)) return { isSuccess: false, reason: "project-not-found" };
  const call = callerFor(reader);
  const repository = await findRepository(call, repositoryId);
  if (!repository.isSuccess) return repository;
  const query = new URLSearchParams({ sha: repository.value.branch, per_page: "1" });
  const listed = await call(`/repositories/${repositoryId}/commits?${query.toString()}`);
  if (!listed.isSuccess) return listed;
  const sha = readString(readList(listed.value)[0], "sha");
  return sha !== undefined && COMMIT_SHA.test(sha)
    ? { isSuccess: true, value: sha }
    : { isSuccess: false, reason: "unexpected-response" };
}

type GitHubGet = (path: string) => Promise<ConnectorResult<unknown>>;

function callerFor({ http, token, signal }: RepositoryReader): GitHubGet {
  return (path) => callGitHub(http.api, { path, authorization: `Bearer ${token}` }, signal);
}

interface Repository {
  readonly label: string;
  readonly branch: string;
}

async function findRepository(
  call: GitHubGet,
  repositoryId: string,
): Promise<ConnectorResult<Repository>> {
  const repository = await call(`/repositories/${repositoryId}`);
  if (!repository.isSuccess) return repository;
  const label = readString(repository.value, "full_name");
  const branch = readString(repository.value, "default_branch");
  return label === undefined || branch === undefined
    ? { isSuccess: false, reason: "unexpected-response" }
    : { isSuccess: true, value: { label, branch } };
}

async function downloadCode(
  { http, token, limits, signal }: RepositoryReader,
  path: string,
): Promise<ConnectorResult<Pick<CodeSource, "files" | "skippedFiles">>> {
  const answer = await http.download(
    {
      url: `${GITHUB_API}${path}`,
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
    if (sha === undefined || !COMMIT_SHA.test(sha)) continue;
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
