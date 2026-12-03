import type { OwnershipRegistry } from "@leakd/dados";
import { verifyOwnership } from "@leakd/motor";
import type { OwnershipMethod } from "@leakd/motor";

import type { InternetClients } from "./internet-clients";

/** Tempo para conferir de novo a prova de dono antes de analisar. */
export const PROOF_CHECK_TIME_LIMIT_IN_MS = 20_000;

export interface AppToRecheck {
  readonly id: string;
  readonly address: string;
  readonly ownership: { readonly token: string; readonly method: OwnershipMethod | null };
}

/**
 * - `holds`: o código continua no site ou no domínio.
 * - `not-proven`: o app nunca teve a prova.
 * - `proof-gone`: o código sumiu ou o site leva para outro lugar. Com o código sumido, a prova é apagada.
 * - `unavailable`: não deu para conferir agora (o app ou a internet falharam).
 */
export type ProofCheck = "holds" | "not-proven" | "proof-gone" | "unavailable";

/** Confere de novo a prova de dono: o Leakd só analisa app de quem manda nele. */
export async function recheckOwnership(
  app: AppToRecheck,
  clients: InternetClients,
  registry: OwnershipRegistry | undefined,
): Promise<ProofCheck> {
  const { method, token } = app.ownership;
  if (method === null) return "not-proven";
  const result = await verifyOwnership({
    address: app.address,
    token,
    method,
    ...clients,
    signal: AbortSignal.timeout(PROOF_CHECK_TIME_LIMIT_IN_MS),
  });
  if (result === "confirmed") return "holds";
  // O código sumiu: a prova deixa de valer até a pessoa confirmar de novo.
  if (result === "code-not-found") await registry?.clearProof(app.id);
  const isProofGone = result === "code-not-found" || result === "redirected-elsewhere";
  return isProofGone ? "proof-gone" : "unavailable";
}
