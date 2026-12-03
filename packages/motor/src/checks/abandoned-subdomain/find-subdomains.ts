import type { SiteSnapshot } from "../../technology/site-snapshot";
import { appTexts } from "../shared/read-json";

/** No máximo esta quantidade de subdomínios é conferida por análise. */
export const MAX_SUBDOMAINS = 10;

/** O próprio site e os subdomínios do mesmo domínio que aparecem na página e nos scripts. */
export function findSubdomains(
  site: SiteSnapshot,
  hostname: string,
  domain: string,
): readonly string[] {
  const escaped = domain.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`(?<![\\w.-])((?:[a-z0-9-]{1,63}\\.){1,4}${escaped})(?![\\w-])`, "gi");
  const names = new Set([hostname]);
  for (const text of [...appTexts(site), ...site.resourceUrls]) {
    for (const match of text.matchAll(pattern)) {
      if (match[1] !== undefined) names.add(match[1].toLowerCase());
      if (names.size >= MAX_SUBDOMAINS) return [...names];
    }
  }
  return [...names];
}
