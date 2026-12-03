import { createHash } from "node:crypto";

import type { HostingSource } from "@leakd/motor";

import type { ConnectorResult } from "../contract/connector";
import { readField, readList, readString } from "../http/api-fields";
import type { PlatformHttp } from "../http/platform-http";
import { callVercel } from "./vercel-api";
import type { VercelAccess } from "./vercel-context";

const DOMAIN_PAGE_SIZE = 100;
/** Até 500 domínios por projeto. */
const MAXIMUM_DOMAIN_PAGES = 5;

/** Quem lê um projeto: o cliente, o acesso de 1 hora e o sinal de parar. */
export interface ProjectReader {
  readonly http: PlatformHttp;
  readonly access: VercelAccess;
  readonly signal: AbortSignal;
}

/**
 * As configurações do projeto que importam para a segurança: os domínios confirmados,
 * se o código é público e se as prévias abrem para qualquer pessoa. Nada além disso.
 */
export async function readProject(
  reader: ProjectReader,
  projectId: string,
): Promise<ConnectorResult<HostingSource>> {
  const path = `/v9/projects/${encodeURIComponent(projectId)}`;
  const [project, domains] = await Promise.all([
    callVercel(reader.http, { access: reader.access, path }, reader.signal),
    readDomains(reader, path),
  ]);
  if (!project.isSuccess) return project;
  if (!domains.isSuccess) return domains;
  const label = readString(project.value, "name");
  if (label === undefined) return { isSuccess: false, reason: "unexpected-response" };
  return {
    isSuccess: true,
    value: {
      projectLabel: label,
      domains: domains.value,
      isSourcePublic: readField(project.value, "publicSource") === true,
      arePreviewsPublic: !isProtected(project.value),
    },
  };
}

/** Uma marca das configurações lidas: muda quando alguma delas muda. */
export async function readProjectVersion(
  reader: ProjectReader,
  projectId: string,
): Promise<ConnectorResult<string>> {
  const read = await readProject(reader, projectId);
  if (!read.isSuccess) return read;
  const digest = createHash("sha256").update(JSON.stringify(read.value)).digest("hex");
  return { isSuccess: true, value: digest.slice(0, 40) };
}

/** As prévias pedem login da Vercel ou senha. Qualquer um dos dois já as fecha. */
function isProtected(project: unknown): boolean {
  return ["ssoProtection", "passwordProtection"].some(
    (field) => readString(readField(project, field), "deploymentType") !== undefined,
  );
}

/** Os domínios confirmados do projeto, em minúsculas. */
async function readDomains(
  reader: ProjectReader,
  projectPath: string,
): Promise<ConnectorResult<readonly string[]>> {
  const names: string[] = [];
  let until: string | undefined;
  for (let page = 0; page < MAXIMUM_DOMAIN_PAGES; page += 1) {
    const query: Record<string, string> = { limit: String(DOMAIN_PAGE_SIZE) };
    if (until !== undefined) query.until = until;
    const listed = await callVercel(
      reader.http,
      { access: reader.access, path: `${projectPath}/domains`, query },
      reader.signal,
    );
    if (!listed.isSuccess) return listed;
    names.push(...readList(listed.value, "domains").flatMap(toVerifiedName));
    until = readString(readField(listed.value, "pagination"), "next");
    if (until === undefined) break;
  }
  return { isSuccess: true, value: names };
}

function toVerifiedName(domain: unknown): string[] {
  const name = readString(domain, "name");
  return name !== undefined && readField(domain, "verified") === true ? [name.toLowerCase()] : [];
}
