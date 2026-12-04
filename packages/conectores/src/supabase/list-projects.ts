import type { ConnectorResult, PlatformProject } from "../contract/connector";
import { readList, readString } from "../http/api-fields";
import type { PlatformHttp } from "../http/platform-http";
import { callSupabase } from "./supabase-api";

/** O número de um projeto do Supabase: 20 letras minúsculas. */
export const PROJECT_REF = /^[a-z]{20}$/;

/** Os projetos que a pessoa liberou para o Leakd na organização. */
export async function listProjects(
  http: PlatformHttp,
  accessToken: string,
  signal: AbortSignal,
): Promise<ConnectorResult<readonly PlatformProject[]>> {
  const listed = await callSupabase(http, { accessToken, path: "/v1/projects" }, signal);
  if (!listed.isSuccess) return listed;
  return { isSuccess: true, value: readList(listed.value).flatMap(toProject) };
}

function toProject(project: unknown): PlatformProject[] {
  const id = readString(project, "ref") ?? readString(project, "id");
  const label = readString(project, "name");
  if (id === undefined || !PROJECT_REF.test(id) || label === undefined) return [];
  return [{ id, label: label.slice(0, 200), domains: [] }];
}
