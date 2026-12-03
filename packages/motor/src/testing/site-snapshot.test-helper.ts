import { parseCookie } from "../technology/parse-cookie";
import type { PageScript, SiteSnapshot } from "../technology/site-snapshot";

/** Uma página vazia, servida por HTTPS, para os testes montarem só o que importa. */
export const EMPTY_SNAPSHOT: SiteSnapshot = {
  url: "https://app.example/",
  status: 200,
  redirects: [],
  headers: {},
  cookies: [],
  html: "",
  resourceUrls: [],
  scripts: [],
  aliases: [],
};

export function createSnapshot(changes: Partial<SiteSnapshot> = {}): SiteSnapshot {
  return { ...EMPTY_SNAPSHOT, ...changes };
}

/** Scripts do próprio app, cada um num arquivo de nome previsível. */
export function scripts(...contents: string[]): readonly PageScript[] {
  return contents.map((content, index) => ({
    url: `https://app.example/script-${String(index)}.js`,
    content,
  }));
}

/** Cookies a partir dos cabeçalhos Set-Cookie. */
export function cookies(...headers: string[]): SiteSnapshot["cookies"] {
  return headers.map(parseCookie);
}
