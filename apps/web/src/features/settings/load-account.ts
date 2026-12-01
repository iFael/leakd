import "server-only";

import { createAccountStore } from "@leakd/dados";
import type { Account } from "@leakd/dados";
import type { Result } from "@leakd/motor";

import { createSupabaseServerClient } from "@/shared/supabase/server-client";

/** A conta de quem entrou. */
export async function loadAccount(): Promise<Result<Account>> {
  const store = createAccountStore(await createSupabaseServerClient());
  return store.getCurrentAccount();
}
