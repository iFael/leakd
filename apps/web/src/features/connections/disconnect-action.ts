"use server";

import { readCurrentPerson } from "@leakd/dados";
import { revalidatePath } from "next/cache";

import { getConnectionDesk, getEventLog } from "@/shared/motor/motor-services";
import { ROUTES } from "@/shared/routes/routes";
import { createSupabaseServerClient } from "@/shared/supabase/server-client";

import { DISCONNECT_MESSAGES } from "./disconnect-state";
import type { DisconnectState } from "./disconnect-state";
import { PLATFORM_NAMES } from "./platform-names";
import { revokeConnection } from "./revoke-connection";

const CONNECTION_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** Desliga uma conta de plataforma de quem entrou: tira o acesso lá e apaga aqui. */
export async function disconnectPlatform(
  _state: DisconnectState,
  formData: FormData,
): Promise<DisconnectState> {
  // A chamada vem do navegador: confere o que chegou antes de usar.
  const connectionId = formData.get("conexao");
  if (typeof connectionId !== "string" || !CONNECTION_ID.test(connectionId)) {
    return { message: DISCONNECT_MESSAGES.notFound, isError: true };
  }
  const person = await readCurrentPerson(await createSupabaseServerClient());
  const desk = getConnectionDesk();
  if (!person.isSuccess || desk === undefined) {
    return { message: DISCONNECT_MESSAGES.unavailable, isError: true };
  }
  const found = await desk.getConnection(person.value.id, connectionId);
  if (!found.isSuccess) return { message: DISCONNECT_MESSAGES.unavailable, isError: true };
  if (found.value === null) return { message: DISCONNECT_MESSAGES.notFound, isError: true };
  const outcome = await revokeConnection(found.value, desk);
  await getEventLog().record({
    level: outcome === "failed" ? "error" : "info",
    event: "connection.removed",
    outcome,
    details: { platform: found.value.platform },
  });
  if (outcome === "failed") return { message: DISCONNECT_MESSAGES.unavailable, isError: true };
  revalidatePath(ROUTES.settings);
  return outcome === "revoked"
    ? {}
    : { message: DISCONNECT_MESSAGES.removedOnly(PLATFORM_NAMES[found.value.platform]) };
}
