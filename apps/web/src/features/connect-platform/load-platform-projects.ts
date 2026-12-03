import "server-only";

import type { PlatformProject } from "@leakd/conectores";
import { createAppStore, readCurrentPerson } from "@leakd/dados";
import type { PlatformConnection } from "@leakd/dados";

import { openPlatformSession } from "@/features/connections/open-platform-session";
import { getConnectionDesk } from "@/shared/motor/motor-services";
import { createSupabaseServerClient } from "@/shared/supabase/server-client";

/** Um app da pessoa, como aparece na escolha. */
export interface AppChoice {
  readonly id: string;
  readonly name: string;
}

export type PlatformProjects =
  | {
      readonly status: "ready";
      readonly connection: Pick<PlatformConnection, "id" | "platform" | "accountLabel">;
      readonly projects: readonly PlatformProject[];
      readonly apps: readonly AppChoice[];
    }
  | { readonly status: "not-found" }
  | { readonly status: "revoked" }
  | { readonly status: "unavailable" };

/** Os projetos de uma conta ligada da pessoa e os apps dela, para ligar um ao outro. */
export async function loadPlatformProjects(connectionId: string): Promise<PlatformProjects> {
  const client = await createSupabaseServerClient();
  const desk = getConnectionDesk();
  const person = await readCurrentPerson(client);
  if (desk === undefined || !person.isSuccess) return { status: "unavailable" };
  const found = await desk.getConnection(person.value.id, connectionId);
  if (!found.isSuccess) return { status: "unavailable" };
  if (found.value === null) return { status: "not-found" };
  const session = await openPlatformSession(found.value, desk);
  if (!session.isSuccess) {
    return { status: session.reason === "access-revoked" ? "revoked" : "unavailable" };
  }
  const [projects, apps] = await Promise.all([
    session.value.listProjects(),
    createAppStore(client).listApps(),
  ]);
  if (!projects.isSuccess || !apps.isSuccess) return { status: "unavailable" };
  const { id, platform, accountLabel } = found.value;
  return {
    status: "ready",
    connection: { id, platform, accountLabel },
    projects: projects.value,
    apps: apps.value.map((app) => ({ id: app.id, name: app.name })),
  };
}
