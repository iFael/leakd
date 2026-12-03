"use server";

import { createAccountStore } from "@leakd/dados";
import type { AlertId } from "@leakd/dados";

import { createSupabaseServerClient } from "@/shared/supabase/server-client";

const ALERT_IDS: ReadonlySet<string> = new Set<AlertId>(["newProblemEmail", "weeklySummary"]);

/** Liga ou desliga um aviso de quem entrou. Devolve se deu certo. */
export async function saveAlert(alert: AlertId, isOn: boolean): Promise<boolean> {
  // A chamada vem do navegador: confere o que chegou antes de gravar.
  if (!ALERT_IDS.has(alert) || typeof isOn !== "boolean") return false;
  const store = createAccountStore(await createSupabaseServerClient());
  const result = await store.setAlert(alert, isOn);
  return result.isSuccess;
}
