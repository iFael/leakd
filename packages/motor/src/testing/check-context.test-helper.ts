import type { AdvisoryClient } from "../advisory/advisory-client";
import { UNAVAILABLE_ADVISORIES } from "../advisory/advisory-client";
import type { BrowserClient } from "../browser/browser-client";
import { UNAVAILABLE_BROWSER } from "../browser/browser-client";
import type { CheckContext } from "../check/check";
import type { DnsClient } from "../dns/dns-client";
import type { InsideSources } from "../inside/inside-sources";
import { NO_INSIDE_SOURCES } from "../inside/inside-sources";
import type { SiteSnapshot } from "../technology/site-snapshot";
import type { WebClient } from "../web/web-client";
import { createFakeDnsClient, createFakeWebClient } from "./fake-clients.test-helper";
import { EMPTY_SNAPSHOT } from "./site-snapshot.test-helper";

export interface ContextChanges {
  readonly site?: Partial<SiteSnapshot>;
  readonly web?: WebClient;
  readonly dns?: DnsClient;
  readonly technologyIds?: readonly string[];
  readonly inside?: InsideSources;
  readonly advisories?: AdvisoryClient;
  readonly browser?: BrowserClient;
}

/** O que uma verificação recebe, com a página vazia e clientes que não acham nada. */
export function createCheckContext(changes: ContextChanges = {}): CheckContext {
  const site = { ...EMPTY_SNAPSHOT, ...changes.site };
  return {
    target: { url: site.url },
    site,
    technologies: (changes.technologyIds ?? []).map((id) => ({
      technology: { id, name: id, kind: "database" },
      foundIn: [],
    })),
    web: changes.web ?? createFakeWebClient({}).client,
    dns: changes.dns ?? createFakeDnsClient({}),
    inside: changes.inside ?? NO_INSIDE_SOURCES,
    advisories: changes.advisories ?? UNAVAILABLE_ADVISORIES,
    browser: changes.browser ?? UNAVAILABLE_BROWSER,
    signal: new AbortController().signal,
  };
}
