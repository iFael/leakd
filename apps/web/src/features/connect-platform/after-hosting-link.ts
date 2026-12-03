import "server-only";

import { PLATFORM_READS } from "@leakd/conectores";
import type { PlatformProject, PlatformSession } from "@leakd/conectores";
import type { MonitoredApp, OwnershipRegistry } from "@leakd/dados";
import type { ConnectionDesk } from "@leakd/dados/motor";
import { isAddressOnDomains } from "@leakd/motor";

import { openPlatformSession } from "@/features/connections/open-platform-session";

/** O que acabou de ser ligado: o app da pessoa a um projeto da hospedagem. */
export interface HostingLink {
  readonly ownerId: string;
  readonly app: MonitoredApp;
  readonly project: PlatformProject;
  readonly session: PlatformSession<"vercel">;
}

export interface AfterHostingLinkParts {
  readonly desk: ConnectionDesk;
  readonly registry: OwnershipRegistry | undefined;
}

/** Como terminou o que vem depois de ligar a hospedagem. */
export interface HostingLinkOutcome {
  readonly isProven: boolean;
  readonly isCodeLinked: boolean;
}

/**
 * Depois de ligar a hospedagem, o Leakd faz sozinho o que dá: prova que o app é da
 * pessoa quando o endereço dele está no projeto, e liga o código quando o projeto diz
 * qual é o repositório e a pessoa já ligou a conta onde ele mora.
 */
export async function afterHostingLink(
  link: HostingLink,
  parts: AfterHostingLinkParts,
): Promise<HostingLinkOutcome> {
  const [isProven, isCodeLinked] = await Promise.all([
    proveByHosting(link, parts.registry),
    linkCodeFromHosting(link, parts.desk),
  ]);
  return { isProven, isCodeLinked };
}

async function proveByHosting(
  { app, project, session }: HostingLink,
  registry: OwnershipRegistry | undefined,
): Promise<boolean> {
  // Prova já feita de outro jeito continua como está: a da hospedagem não toma o lugar.
  if (app.ownership.method !== null || registry === undefined) return false;
  const reading = await session.read(project.id);
  if (!reading.isSuccess || !isAddressOnDomains(app.address, reading.value.domains)) return false;
  const recorded = await registry.recordProof(app.id, "hosting");
  return recorded.isSuccess;
}

async function linkCodeFromHosting(
  { ownerId, app, project }: HostingLink,
  desk: ConnectionDesk,
): Promise<boolean> {
  const { linkedCode } = project;
  if (linkedCode === undefined || PLATFORM_READS[linkedCode.platform] !== "code") return false;
  const [sources, connections] = await Promise.all([
    desk.listAppSources(app.id),
    desk.listConnections(ownerId),
  ]);
  // Código já ligado pela pessoa fica como ela escolheu.
  if (!sources.isSuccess || sources.value.some((source) => source.kind === "code")) return false;
  if (!connections.isSuccess) return false;
  for (const connection of connections.value) {
    if (connection.platform !== linkedCode.platform) continue;
    const session = await openPlatformSession(connection, desk);
    const projects = session.isSuccess ? await session.value.listProjects() : session;
    const found = projects.isSuccess
      ? projects.value.find((item) => item.id === linkedCode.projectId)
      : undefined;
    if (found === undefined) continue;
    const linked = await desk.linkAppSource({
      appId: app.id,
      ownerId,
      kind: "code",
      connectionId: connection.id,
      externalProjectId: found.id,
      projectLabel: found.label,
    });
    return linked.isSuccess;
  }
  return false;
}
