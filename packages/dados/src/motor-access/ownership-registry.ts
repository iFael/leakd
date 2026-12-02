import type { OwnershipMethod, Result } from "@leakd/motor";

import type { OwnershipRegistry } from "../contract/stores";
import type { MotorDatabase } from "./motor-database";

export const OWNERSHIP_REGISTRY_ERRORS = {
  notFound: "O app não foi encontrado.",
  unavailable: "Não foi possível falar com o banco agora.",
} as const;

const RECORD_PROOF =
  "update public.apps set ownership_method = $2, ownership_verified_at = now() where id = $1";

const CLEAR_PROOF =
  "update public.apps set ownership_method = null, ownership_verified_at = null where id = $1";

async function changeProof(
  database: MotorDatabase,
  statement: string,
  values: readonly (string | null)[],
): Promise<Result<null>> {
  try {
    const changedRows = await database.execute(statement, values);
    return changedRows === 1
      ? { isSuccess: true, value: null }
      : { isSuccess: false, reason: OWNERSHIP_REGISTRY_ERRORS.notFound };
  } catch {
    return { isSuccess: false, reason: OWNERSHIP_REGISTRY_ERRORS.unavailable };
  }
}

/** Grava e desfaz a prova de dono. Só o motor escreve aqui: a pessoa não consegue forjar. */
export function createOwnershipRegistry(database: MotorDatabase): OwnershipRegistry {
  return {
    recordProof: (appId: string, method: OwnershipMethod) =>
      changeProof(database, RECORD_PROOF, [appId, method]),
    clearProof: (appId: string) => changeProof(database, CLEAR_PROOF, [appId]),
  };
}
