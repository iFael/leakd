import { findTags } from "../../html/find-tags";

const POLICY_ADDRESS = /privacidade|privacy|lgpd|protecao-de-dados|dados-pessoais/i;
// Rota da política no código de um app de página única (ex.: "/privacidade").
const POLICY_ROUTE = /["'`]\/(?:politica-de-)?(?:privacidade|privacy)(?:-policy)?["'`/]/i;
const POLICY_TEXT =
  /pol[ií]tica\s{1,4}de\s{1,4}privacidade|privacy\s{1,4}policy|aviso\s{1,4}de\s{1,4}privacidade/i;

/** Sinal de que o texto fala de quem cuida dos dados (LGPD, art. 41). */
export const DATA_OFFICER = /encarregad[oa]|\bDPO\b|data\s{1,4}protection\s{1,4}officer/i;

/** Sinal de que a página aberta é mesmo a política (e não uma casca vazia de app). */
export const POLICY_CONTENT = /privacidade|privacy/i;

/** Onde o app mostra a política, se mostra. */
export type PolicyPlace =
  | { readonly status: "link"; readonly path: string }
  /** O texto aparece, mas não há link para abrir (ex.: dentro do código do app). */
  | { readonly status: "mentioned" }
  | { readonly status: "missing" };

/** Procura o link da política na página e, se não achar, o nome dela no código do app. */
export function findPrivacyPolicy(
  html: string,
  siteUrl: string,
  scripts: readonly string[],
): PolicyPlace {
  const origin = new URL(siteUrl).origin;
  for (const link of findTags(html, "a")) {
    const href = link.get("href") ?? "";
    if (!POLICY_ADDRESS.test(href)) continue;
    const address = toSameSitePath(href, siteUrl, origin);
    return address === undefined ? { status: "mentioned" } : { status: "link", path: address };
  }
  const isMentioned = [html, ...scripts].some(
    (text) => POLICY_TEXT.test(text) || POLICY_ROUTE.test(text),
  );
  return isMentioned ? { status: "mentioned" } : { status: "missing" };
}

function toSameSitePath(href: string, siteUrl: string, origin: string): string | undefined {
  try {
    const url = new URL(href, siteUrl);
    return url.origin === origin ? `${url.pathname}${url.search}` : undefined;
  } catch {
    return undefined;
  }
}
