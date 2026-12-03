import "server-only";

import { createAccountStore, createConnectionStore } from "@leakd/dados";
import type { Account, PlatformConnection } from "@leakd/dados";
import type { Result } from "@leakd/motor";

import { createSupabaseServerClient } from "@/shared/supabase/server-client";

/** A conta de quem entrou. */
export async function loadAccount(): Promise<Result<Account>> {
  const store = createAccountStore(await createSupabaseServerClient());
  return store.getCurrentAccount();
}

/** As contas de plataforma ligadas de quem entrou, ou nada quando não deu para carregar. */
export async function loadConnections(): Promise<readonly PlatformConnection[] | undefined> {
  const store = createConnectionStore(await createSupabaseServerClient());
  const connections = await store.listConnections();
  return connections.isSuccess ? connections.value : undefined;
}
