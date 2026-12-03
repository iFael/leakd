import type { Target } from "../check/check";
import type { DnsClient } from "../dns/dns-client";
import type { Result } from "../result/result";
import { fail, succeed } from "../result/result";
import type { WebClient, WebResponse } from "../web/web-client";
import { parseCookie } from "./parse-cookie";
import type { PageScript, SiteSnapshot } from "./site-snapshot";

/** Quantos scripts do próprio app são lidos, no máximo, para não pesar no app. */
export const MAXIMUM_SCRIPTS_READ = 15;

/** Quantos endereços citados na página são guardados, no máximo. */
export const MAXIMUM_RESOURCE_URLS = 500;

export interface SnapshotSources {
  readonly target: Target;
  readonly web: WebClient;
  readonly dns: DnsClient;
  readonly signal: AbortSignal;
}

// Tamanhos limitados: o texto vem do app analisado e não pode travar a leitura.
const RESOURCE_ATTRIBUTE = /\b(?:src|href)\s{0,8}=\s{0,8}["']([^"']{1,2048})["']/gi;
const SCRIPT_PATH = /\.m?js$/i;

/** Visita a página do app, só lendo, e junta as pistas para a detecção de tecnologias. */
export async function collectSnapshot(sources: SnapshotSources): Promise<Result<SiteSnapshot>> {
  const page = await sources.web.fetch({ url: sources.target.url }, sources.signal);
  if (!page.isSuccess) return fail(page.reason);
  const resourceUrls = extractResourceUrls(page.value.body, page.value.url);
  return succeed({
    url: page.value.url,
    status: page.value.status,
    redirects: page.value.redirects,
    headers: page.value.headers,
    cookies: page.value.cookies.map(parseCookie),
    html: page.value.body,
    resourceUrls,
    scripts: await readOwnScripts(resourceUrls, page.value.url, sources),
    aliases: await readAliases(page.value.url, sources),
    ...readCertificate(page.value),
  });
}

/** Os endereços citados em src e href, já completos e sem repetição. */
export function extractResourceUrls(html: string, pageUrl: string): readonly string[] {
  const urls = new Set<string>();
  for (const [, value] of html.matchAll(RESOURCE_ATTRIBUTE)) {
    const url = toWebUrl(value, pageUrl);
    if (url !== undefined) urls.add(url);
    if (urls.size >= MAXIMUM_RESOURCE_URLS) break;
  }
  return [...urls];
}

function toWebUrl(value: string | undefined, pageUrl: string): string | undefined {
  if (value === undefined || !URL.canParse(value, pageUrl)) return undefined;
  const url = new URL(value, pageUrl);
  return url.protocol === "http:" || url.protocol === "https:" ? url.href : undefined;
}

function readCertificate(page: WebResponse): Pick<SiteSnapshot, "certificate"> {
  return page.certificate === undefined ? {} : { certificate: page.certificate };
}

async function readOwnScripts(
  resourceUrls: readonly string[],
  pageUrl: string,
  sources: SnapshotSources,
): Promise<readonly PageScript[]> {
  const { hostname } = new URL(pageUrl);
  const ownScripts = resourceUrls
    .filter((url) => new URL(url).hostname === hostname && SCRIPT_PATH.test(new URL(url).pathname))
    .slice(0, MAXIMUM_SCRIPTS_READ);
  const scripts: PageScript[] = [];
  // Um por vez, para não pesar no app.
  for (const url of ownScripts) {
    const script = await sources.web.fetch({ url }, sources.signal);
    if (script.isSuccess && script.value.status === 200) {
      scripts.push({ url, content: script.value.body });
    }
  }
  return scripts;
}

async function readAliases(pageUrl: string, sources: SnapshotSources): Promise<readonly string[]> {
  const { hostname } = new URL(pageUrl);
  const aliases = await sources.dns.resolve(hostname, "CNAME", sources.signal);
  return aliases.isSuccess ? aliases.value : [];
}
