import type { DnsClient } from "../dns/dns-client";
import type { WebClient } from "../web/web-client";
import { findMetaTokens } from "./find-meta-tokens";
import type { SiteOwnershipMethod } from "./ownership-method";
import { isOwnershipToken, ownershipDnsRecord } from "./ownership-proof";

/** O que a conferência da prova encontrou. */
export const OWNERSHIP_CHECK_RESULTS = [
  "confirmed",
  "code-not-found",
  "app-unreachable",
  "redirected-elsewhere",
  "domain-unreachable",
  "invalid-request",
] as const;

export type OwnershipCheckResult = (typeof OWNERSHIP_CHECK_RESULTS)[number];

export interface OwnershipCheck {
  /** O endereço cadastrado do app. A prova vale para o nome dele, como "loja.com.br". */
  readonly address: string;
  readonly token: string;
  readonly method: SiteOwnershipMethod;
  readonly web: WebClient;
  readonly dns: DnsClient;
  readonly signal: AbortSignal;
}

/** Confere se o código do app está no site ou no domínio, só lendo. */
export async function verifyOwnership(check: OwnershipCheck): Promise<OwnershipCheckResult> {
  if (!isOwnershipToken(check.token) || !URL.canParse(check.address)) return "invalid-request";
  const address = new URL(check.address);
  return check.method === "meta-tag"
    ? verifyMetaTag(address, check)
    : verifyDnsRecord(address.hostname, check);
}

async function verifyMetaTag(address: URL, check: OwnershipCheck): Promise<OwnershipCheckResult> {
  // Sempre a página inicial: a prova vale para o site todo, não para uma página solta.
  const page = await check.web.fetch({ url: `${address.origin}/` }, check.signal);
  if (!page.isSuccess || page.value.status >= 400) return "app-unreachable";
  // Um redirecionamento para outro site não prova nada sobre este.
  if (!isSameSite(new URL(page.value.url).hostname, address.hostname)) {
    return "redirected-elsewhere";
  }
  return findMetaTokens(page.value.body).includes(check.token) ? "confirmed" : "code-not-found";
}

async function verifyDnsRecord(
  hostname: string,
  check: OwnershipCheck,
): Promise<OwnershipCheckResult> {
  const record = ownershipDnsRecord(check.token, hostname);
  const answer = await check.dns.resolve(record.name, "TXT", check.signal);
  if (answer.isSuccess) {
    return answer.value.some((value) => value.trim().toLowerCase() === record.value)
      ? "confirmed"
      : "code-not-found";
  }
  return answer.reason === "name-not-found" ? "code-not-found" : "domain-unreachable";
}

/** O mesmo nome, com ou sem "www.". */
function isSameSite(finalHostname: string, hostname: string): boolean {
  const withoutWww = (name: string): string => name.toLowerCase().replace(/^www\./, "");
  return withoutWww(finalHostname) === withoutWww(hostname);
}
