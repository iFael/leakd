"use server";

import { createAppStore } from "@leakd/dados";

import { createSupabaseServerClient } from "@/shared/supabase/server-client";

/**
 * Liga ou desliga a vigilância semanal de um app da pessoa. Só liga em app com a
 * prova de dono: o Leakd nunca vigia um app que não é de quem pediu.
 */
export async function setAppMonitoring(appId: string, isOn: boolean): Promise<boolean> {
  if (typeof appId !== "string" || typeof isOn !== "boolean") return false;
  const store = createAppStore(await createSupabaseServerClient());
  if (isOn) {
    const app = await store.getApp(appId);
    if (!app.isSuccess || app.value.ownership.verifiedAt === null) return false;
  }
  const result = await store.setMonitoring(appId, isOn);
  return result.isSuccess;
}
