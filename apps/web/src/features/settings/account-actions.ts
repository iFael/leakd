"use server";

import { ACCOUNT_ERRORS, createAccountStore } from "@leakd/dados";
import { revalidatePath } from "next/cache";

import { createSupabaseServerClient } from "@/shared/supabase/server-client";

import { ACCOUNT_NAME_ERRORS, readName } from "./account-name-state";
import type { AccountNameState } from "./account-name-state";

/** Salva o nome da conta de quem entrou. */
export async function saveAccountName(
  _state: AccountNameState,
  formData: FormData,
): Promise<AccountNameState> {
  const name = readName(formData);
  const store = createAccountStore(await createSupabaseServerClient());
  const result = await store.updateDisplayName(name);
  if (result.isSuccess) {
    revalidatePath("/", "layout");
    return { outcome: "saved", name: result.value.displayName };
  }
  const errorMessage =
    result.reason === ACCOUNT_ERRORS.invalidName ? result.reason : ACCOUNT_NAME_ERRORS.unavailable;
  return { outcome: "failed", errorMessage, name };
}
