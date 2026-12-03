import type { ConnectorResult, PlatformProject } from "../contract/connector";
import type { PlatformHttp } from "../http/platform-http";
import { readList, readString } from "../http/api-fields";
import { callGitHub } from "./github-api";

const PAGE_SIZE = 100;
/** Até 1.000 repositórios por conta ligada. */
const MAXIMUM_PAGES = 10;

/** Os repositórios que a pessoa escolheu mostrar ao Leakd na instalação. */
export async function listRepositories(
  http: PlatformHttp,
  installationToken: string,
  signal: AbortSignal,
): Promise<ConnectorResult<readonly PlatformProject[]>> {
  const projects: PlatformProject[] = [];
  for (let page = 1; page <= MAXIMUM_PAGES; page += 1) {
    const listed = await callGitHub(
      http,
      {
        path: `/installation/repositories?per_page=${String(PAGE_SIZE)}&page=${String(page)}`,
        authorization: `Bearer ${installationToken}`,
      },
      signal,
    );
    if (!listed.isSuccess) return listed;
    const repositories = readList(listed.value, "repositories");
    projects.push(...repositories.flatMap(toProject));
    if (repositories.length < PAGE_SIZE) break;
  }
  return { isSuccess: true, value: projects };
}

function toProject(repository: unknown): PlatformProject[] {
  const id = readString(repository, "id");
  const label = readString(repository, "full_name");
  return id === undefined || label === undefined ? [] : [{ id, label, domains: [] }];
}
