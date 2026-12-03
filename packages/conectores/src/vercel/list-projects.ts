import type { ConnectorResult, PlatformProject } from "../contract/connector";
import { readField, readList, readString } from "../http/api-fields";
import type { PlatformHttp } from "../http/platform-http";
import { callVercel } from "./vercel-api";
import type { VercelAccess } from "./vercel-context";

const PAGE_SIZE = 100;
/** Até 1.000 projetos por conta ligada. */
const MAXIMUM_PAGES = 10;

/** Os projetos que a pessoa liberou para o Leakd ao instalar a integração. */
export async function listProjects(
  http: PlatformHttp,
  access: VercelAccess,
  signal: AbortSignal,
): Promise<ConnectorResult<readonly PlatformProject[]>> {
  const projects: PlatformProject[] = [];
  let from: string | undefined;
  for (let page = 0; page < MAXIMUM_PAGES; page += 1) {
    const query: Record<string, string> = { limit: String(PAGE_SIZE) };
    if (from !== undefined) query.from = from;
    const listed = await callVercel(http, { access, path: "/v10/projects", query }, signal);
    if (!listed.isSuccess) return listed;
    projects.push(...readList(listed.value, "projects").flatMap(toProject));
    from = readString(readField(listed.value, "pagination"), "next");
    if (from === undefined) break;
  }
  return { isSuccess: true, value: projects };
}

function toProject(project: unknown): PlatformProject[] {
  const id = readString(project, "id");
  const label = readString(project, "name");
  if (id === undefined || label === undefined) return [];
  const linkedCode = readLinkedCode(project);
  return [{ id, label, domains: [], ...(linkedCode === undefined ? {} : { linkedCode }) }];
}

/** O repositório do GitHub ligado ao projeto na Vercel, quando houver. */
function readLinkedCode(project: unknown): PlatformProject["linkedCode"] {
  const link = readField(project, "link");
  const repositoryId = readString(link, "repoId");
  const isGitHub = readString(link, "type") === "github";
  return isGitHub && repositoryId !== undefined
    ? { platform: "github", projectId: repositoryId }
    : undefined;
}
