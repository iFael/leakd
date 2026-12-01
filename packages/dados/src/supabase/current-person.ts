import type { Result } from "@leakd/motor";

import type { LeakdClient } from "./leakd-client";

export interface CurrentPerson {
  readonly id: string;
  readonly email: string;
}

export const NOT_SIGNED_IN = "Ninguém entrou na conta.";

/** Quem está usando agora, lido do login (o banco confere o mesmo login em cada consulta). */
export async function readCurrentPerson(client: LeakdClient): Promise<Result<CurrentPerson>> {
  const { data, error } = await client.auth.getClaims();
  if (error !== null || data === null) {
    return { isSuccess: false, reason: NOT_SIGNED_IN };
  }
  const email = typeof data.claims.email === "string" ? data.claims.email : "";
  return { isSuccess: true, value: { id: data.claims.sub, email } };
}
