import type { DnsClient } from "../dns/dns-client";
import type { WebClient } from "../web/web-client";
import type { SiteOwnershipMethod } from "./ownership-method";
import { verifyOwnership } from "./verify-ownership";

/** A prova guardada de um app: o método fica vazio enquanto ninguém provou. */
export interface StoredOwnership {
  readonly address: string;
  readonly token: string;
  readonly method: SiteOwnershipMethod | null;
}

/** O que fazer antes de analisar um app. */
export const ANALYSIS_PERMISSIONS = [
  /** A prova continua no lugar: a análise pode rodar. */
  "allowed",
  /** O app nunca foi provado. */
  "not-proven",
  /** O código sumiu ou o site leva para outro lugar: a prova deixa de valer. */
  "proof-lost",
  /** O site ou o domínio não responderam agora: a prova fica, mas a análise espera. */
  "cannot-confirm",
] as const;

export type AnalysisPermission = (typeof ANALYSIS_PERMISSIONS)[number];

export interface AnalysisOwnershipCheck {
  readonly ownership: StoredOwnership;
  readonly web: WebClient;
  readonly dns: DnsClient;
  readonly signal: AbortSignal;
}

/**
 * Antes de cada análise a prova é conferida de novo, do mesmo jeito que foi feita.
 * Quem deixou de ser dono do endereço não consegue mais analisar o site.
 */
export async function confirmBeforeAnalysis(
  check: AnalysisOwnershipCheck,
): Promise<AnalysisPermission> {
  const { address, token, method } = check.ownership;
  if (method === null) return "not-proven";
  const result = await verifyOwnership({ ...check, address, token, method });
  switch (result) {
    case "confirmed":
      return "allowed";
    case "code-not-found":
    case "redirected-elsewhere":
      return "proof-lost";
    case "app-unreachable":
    case "domain-unreachable":
      return "cannot-confirm";
    case "invalid-request":
      return "not-proven";
  }
}
