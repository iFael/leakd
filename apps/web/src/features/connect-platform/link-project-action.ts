"use server";

import { PLATFORM_READS } from "@leakd/conectores";
import type { PlatformProject, PlatformSession } from "@leakd/conectores";
import { createAppStore, readCurrentPerson } from "@leakd/dados";
import type { MonitoredApp } from "@leakd/dados";
import type { ConnectionDesk, StoredConnection } from "@leakd/dados/motor";
import { redirect } from "next/navigation";

import { openPlatformSession } from "@/features/connections/open-platform-session";
import {
  getConnectionDesk,
  getEventLog,
  getOwnershipRegistry,
} from "@/shared/motor/motor-services";
import { ROUTES } from "@/shared/routes/routes";
import { createSupabaseServerClient } from "@/shared/supabase/server-client";

import { afterHostingLink } from "./after-hosting-link";
import { LINK_PROJECT_ERRORS } from "./link-project-state";
import type { LinkProjectState } from "./link-project-state";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/**
 * Diz ao Leakd que um projeto da conta ligada é de um app da pessoa. Tudo o que vem do
 * navegador é conferido: a conta e o app precisam ser dela, e o projeto precisa estar na
 * lista que a própria plataforma devolve agora.
 */
export async function linkProject(
  _state: LinkProjectState,
  formData: FormData,
): Promise<LinkProjectState> {
  const [connectionId, appId, projectId] = ["conexao", "app", "projeto"].map((field) =>
    formData.get(field),
  );
  if (typeof connectionId !== "string" || !UUID.test(connectionId)) {
    return { errorMessage: LINK_PROJECT_ERRORS.notFound };
  }
  if (typeof appId !== "string" || !UUID.test(appId) || typeof projectId !== "string") {
    return { errorMessage: LINK_PROJECT_ERRORS.missingChoice };
  }
  const problem = await saveLink(connectionId, appId, projectId);
  if (problem !== undefined) return { errorMessage: problem };
  redirect(ROUTES.myApps);
}

async function saveLink(
  connectionId: string,
  appId: string,
  projectId: string,
): Promise<string | undefined> {
  const client = await createSupabaseServerClient();
  const desk = getConnectionDesk();
  const [person, app] = await Promise.all([
    readCurrentPerson(client),
    createAppStore(client).getApp(appId),
  ]);
  if (desk === undefined || !person.isSuccess) return LINK_PROJECT_ERRORS.unavailable;
  const connection = await desk.getConnection(person.value.id, connectionId);
  if (!connection.isSuccess) return LINK_PROJECT_ERRORS.unavailable;
  if (connection.value === null || !app.isSuccess) return LINK_PROJECT_ERRORS.notFound;
  const session = await openPlatformSession(connection.value, desk);
  if (!session.isSuccess) return LINK_PROJECT_ERRORS.unavailable;
  const projects = await session.value.listProjects();
  if (!projects.isSuccess) return LINK_PROJECT_ERRORS.unavailable;
  const project = projects.value.find((item) => item.id === projectId);
  if (project === undefined) return LINK_PROJECT_ERRORS.notFound;
  const chosen = { ownerId: person.value.id, app: app.value, project, session: session.value };
  return recordLink(desk, connection.value, chosen);
}

interface ChosenProject {
  readonly ownerId: string;
  readonly app: MonitoredApp;
  readonly project: PlatformProject;
  readonly session: PlatformSession<StoredConnection["platform"]>;
}

async function recordLink(
  desk: ConnectionDesk,
  connection: StoredConnection,
  { ownerId, app, project, session }: ChosenProject,
): Promise<string | undefined> {
  const linked = await desk.linkAppSource({
    appId: app.id,
    ownerId,
    kind: PLATFORM_READS[connection.platform],
    connectionId: connection.id,
    externalProjectId: project.id,
    projectLabel: project.label,
  });
  const extras =
    linked.isSuccess && connection.platform === "vercel"
      ? await afterHostingLink(
          { ownerId, app, project, session: session as PlatformSession<"vercel"> },
          { desk, registry: getOwnershipRegistry() },
        )
      : undefined;
  await getEventLog().record({
    level: linked.isSuccess ? "info" : "error",
    event: "app-source.linked",
    outcome: linked.isSuccess ? "saved" : "failed",
    details: { platform: connection.platform, ...extras },
  });
  return linked.isSuccess ? undefined : LINK_PROJECT_ERRORS.unavailable;
}
