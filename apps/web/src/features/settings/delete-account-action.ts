"use server";

import { createAccountStore } from "@leakd/dados";
import { redirect } from "next/navigation";

import { signInWithNoticePath } from "@/features/sign-in/sign-in-notice";
import { createSupabaseServerClient } from "@/shared/supabase/server-client";

import { DELETE_ACCOUNT_ERRORS, isDeleteConfirmed } from "./delete-account-state";
import type { DeleteAccountState } from "./delete-account-state";

/** Exclui a conta e tudo da pessoa (LGPD), sai da conta e volta para a tela de entrar. */
export async function deleteAccount(
  _state: DeleteAccountState,
  formData: FormData,
): Promise<DeleteAccountState> {
  if (!isDeleteConfirmed(formData)) {
    return { errorMessage: DELETE_ACCOUNT_ERRORS.notConfirmed };
  }
  const supabase = await createSupabaseServerClient();
  const result = await createAccountStore(supabase).deleteAccount();
  if (!result.isSuccess) {
    return { errorMessage: DELETE_ACCOUNT_ERRORS.unavailable };
  }
  // O login já não existe; isto só limpa os cookies deste aparelho.
  await supabase.auth.signOut({ scope: "local" });
  redirect(signInWithNoticePath("conta-excluida"));
}
