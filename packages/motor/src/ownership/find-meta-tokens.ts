import { OWNERSHIP_PROOF_NAME } from "./ownership-proof";

/** Só o começo da página é lido: a linha de prova fica no <head>. */
export const MAXIMUM_HEAD_CHARACTERS = 200_000;

// Tamanhos limitados: o texto vem do site e não pode travar a leitura.
const META_TAG = /<meta\b[^<>]{0,1000}>/gi;
const ATTRIBUTE =
  /\b(name|content)\s{0,8}=\s{0,8}(?:"([^"]{0,300})"|'([^']{0,300})'|([^\s"'>]{1,300}))/gi;

/** Os códigos de prova escritos em linhas <meta name="leakd-verificacao"> do <head>. */
export function findMetaTokens(html: string): readonly string[] {
  const head = readHead(html);
  const tokens: string[] = [];
  for (const [tag] of head.matchAll(META_TAG)) {
    const attributes = readAttributes(tag);
    if (
      attributes.name?.toLowerCase() === OWNERSHIP_PROOF_NAME &&
      attributes.content !== undefined
    ) {
      tokens.push(attributes.content.trim().toLowerCase());
    }
  }
  return tokens;
}

function readHead(html: string): string {
  const start = html.slice(0, MAXIMUM_HEAD_CHARACTERS);
  const headEnd = start.search(/<\/head\s*>/i);
  return headEnd === -1 ? start : start.slice(0, headEnd);
}

function readAttributes(tag: string): { name?: string; content?: string } {
  const attributes: { name?: string; content?: string } = {};
  for (const [, key, doubleQuoted, singleQuoted, bare] of tag.matchAll(ATTRIBUTE)) {
    const value = doubleQuoted ?? singleQuoted ?? bare ?? "";
    if (key?.toLowerCase() === "name") attributes.name ??= value;
    if (key?.toLowerCase() === "content") attributes.content ??= value;
  }
  return attributes;
}
