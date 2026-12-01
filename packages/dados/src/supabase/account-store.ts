import type { Result } from "@leakd/motor";

import type { Account } from "../contract/records";
import type { AccountStore } from "../contract/stores";
import { readCurrentPerson } from "./current-person";
import type { LeakdClient } from "./leakd-client";
import type { ProfileRow } from "./rows";
import { toAccount } from "./to-records";

const PROFILE_COLUMNS = "id, display_name, has_seen_welcome, created_at";

export const MAXIMUM_NAME_LENGTH = 100;

export const ACCOUNT_ERRORS = {
  notFound: "A conta não foi encontrada.",
  invalidName: `O nome pode ter até ${String(MAXIMUM_NAME_LENGTH)} caracteres.`,
  unavailable: "Não foi possível falar com o banco agora.",
} as const;

type ProfileChange = { display_name: string } | { has_seen_welcome: true };

interface ProfileAnswer {
  readonly data: ProfileRow | null;
  readonly error: unknown;
}

function toAccountResult(answer: ProfileAnswer, email: string): Result<Account> {
  if (answer.error !== null) {
    return { isSuccess: false, reason: ACCOUNT_ERRORS.unavailable };
  }
  if (answer.data === null) {
    return { isSuccess: false, reason: ACCOUNT_ERRORS.notFound };
  }
  return { isSuccess: true, value: toAccount(answer.data, email) };
}

async function getCurrentAccount(client: LeakdClient): Promise<Result<Account>> {
  const person = await readCurrentPerson(client);
  if (!person.isSuccess) {
    return person;
  }
  const answer = await client
    .from("profiles")
    .select(PROFILE_COLUMNS)
    .eq("id", person.value.id)
    .maybeSingle();
  return toAccountResult(answer, person.value.email);
}

async function changeProfile(client: LeakdClient, change: ProfileChange): Promise<Result<Account>> {
  const person = await readCurrentPerson(client);
  if (!person.isSuccess) {
    return person;
  }
  const answer = await client
    .from("profiles")
    .update(change)
    .eq("id", person.value.id)
    .select(PROFILE_COLUMNS)
    .maybeSingle();
  return toAccountResult(answer, person.value.email);
}

async function deleteAccount(client: LeakdClient): Promise<Result<null>> {
  const { error } = await client.rpc("delete_own_account");
  if (error !== null) {
    return { isSuccess: false, reason: ACCOUNT_ERRORS.unavailable };
  }
  return { isSuccess: true, value: null };
}

/** A conta de quem entrou, guardada no Supabase. */
export function createAccountStore(client: LeakdClient): AccountStore {
  return {
    getCurrentAccount: () => getCurrentAccount(client),
    updateDisplayName: async (displayName) => {
      const name = displayName.trim();
      if (name.length > MAXIMUM_NAME_LENGTH) {
        return { isSuccess: false, reason: ACCOUNT_ERRORS.invalidName };
      }
      return changeProfile(client, { display_name: name });
    },
    markWelcomeAsSeen: () => changeProfile(client, { has_seen_welcome: true }),
    deleteAccount: () => deleteAccount(client),
  };
}
