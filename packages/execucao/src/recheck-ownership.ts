import type { OwnershipRegistry } from "@leakd/dados";
import { isAddressOnDomains, verifyOwnership } from "@leakd/motor";
import type { OwnershipMethod, SiteOwnershipMethod } from "@leakd/motor";

import type { InternetClients } from "./internet-clients";

/** Tempo para conferir de novo a prova de dono antes de analisar. */
export const PROOF_CHECK_TIME_LIMIT_IN_MS = 20_000;

export interface AppToRecheck {
  readonly id: string;
  readonly address: string;
  readonly ownership: { readonly token: string; readonly method: OwnershipMethod | null };
}

/**
 * Lê os domínios confirmados do projeto da hospedagem ligado ao app. `null` quando o app
 * não tem hospedagem ligada; nada quando não deu para perguntar à plataforma agora.
 */
export type HostingDomainsReader = (
  appId: string,
  signal: AbortSignal,
) => Promise<readonly string[] | null | undefined>;

/** Com o que a prova é conferida de novo. */
export interface ProofCheckers {
  readonly clients: InternetClients;
  readonly registry: OwnershipRegistry | undefined;
  /** Só existe onde os conectores estão configurados. Sem ele, a prova pela hospedagem espera. */
  readonly readHostingDomains?: HostingDomainsReader | undefined;
}

/**
 * - `holds`: o código continua no site ou no domínio, ou o domínio continua no projeto.
 * - `not-proven`: o app nunca teve a prova.
 * - `proof-gone`: o código sumiu, o site leva para outro lugar ou o domínio saiu do
 *   projeto. Com o código ou o domínio sumidos, a prova é apagada.
 * - `unavailable`: não deu para conferir agora (o app, a internet ou a plataforma falharam).
 */
export type ProofCheck = "holds" | "not-proven" | "proof-gone" | "unavailable";

/** Confere de novo a prova de dono: o Leakd só analisa app de quem manda nele. */
export async function recheckOwnership(
  app: AppToRecheck,
  checkers: ProofCheckers,
): Promise<ProofCheck> {
  const { method } = app.ownership;
  if (method === null) return "not-proven";
  return method === "hosting" ? recheckHosting(app, checkers) : recheckSite(app, method, checkers);
}

async function recheckSite(
  app: AppToRecheck,
  method: SiteOwnershipMethod,
  { clients, registry }: ProofCheckers,
): Promise<ProofCheck> {
  const signal = AbortSignal.timeout(PROOF_CHECK_TIME_LIMIT_IN_MS);
  const result = await verifyOwnership({
    address: app.address,
    token: app.ownership.token,
    method,
    ...clients,
    signal,
  });
  if (result === "confirmed") return "holds";
  // O código sumiu: a prova deixa de valer até a pessoa confirmar de novo.
  if (result === "code-not-found") await registry?.clearProof(app.id);
  const isProofGone = result === "code-not-found" || result === "redirected-elsewhere";
  return isProofGone ? "proof-gone" : "unavailable";
}

async function recheckHosting(
  app: AppToRecheck,
  { registry, readHostingDomains }: ProofCheckers,
): Promise<ProofCheck> {
  const signal = AbortSignal.timeout(PROOF_CHECK_TIME_LIMIT_IN_MS);
  const domains = await readHostingDomains?.(app.id, signal);
  if (domains === undefined) return "unavailable";
  if (domains !== null && isAddressOnDomains(app.address, domains)) return "holds";
  // A hospedagem foi desligada do app, ou o domínio saiu do projeto: a prova acaba aqui.
  await registry?.clearProof(app.id);
  return "proof-gone";
}
