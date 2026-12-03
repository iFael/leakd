/** As etiquetas de HTML que as verificações leem. */
export type TagName = "script" | "link" | "a" | "form" | "iframe";

/** Os atributos de uma etiqueta, com o nome em minúsculas. Atributo sem valor vem vazio. */
export type TagAttributes = ReadonlyMap<string, string>;

/** Quantas etiquetas são lidas, no máximo, de uma página. */
export const MAXIMUM_TAGS = 2_000;

// Tamanhos limitados: o texto vem do app analisado e não pode travar a leitura.
const ATTRIBUTE =
  /([a-z_:][-a-z0-9_:.]{0,40})(?:\s{0,8}=\s{0,8}(?:"([^"]{0,2048})"|'([^']{0,2048})'|([^\s"'<>]{1,2048})))?/gi;

const TAG_PATTERNS: Readonly<Record<TagName, RegExp>> = {
  script: /<script\b([^<>]{0,4000})>/gi,
  link: /<link\b([^<>]{0,4000})>/gi,
  a: /<a\b([^<>]{0,4000})>/gi,
  form: /<form\b([^<>]{0,4000})>/gi,
  iframe: /<iframe\b([^<>]{0,4000})>/gi,
};

/** Acha as etiquetas de um tipo na página e lê os atributos de cada uma. */
export function findTags(html: string, name: TagName): readonly TagAttributes[] {
  const tags: TagAttributes[] = [];
  for (const [, inside = ""] of html.matchAll(TAG_PATTERNS[name])) {
    tags.push(readAttributes(inside));
    if (tags.length >= MAXIMUM_TAGS) break;
  }
  return tags;
}

function readAttributes(inside: string): TagAttributes {
  const attributes = new Map<string, string>();
  for (const [, key = "", doubleQuoted, singleQuoted, bare] of inside.matchAll(ATTRIBUTE)) {
    const name = key.toLowerCase();
    if (!attributes.has(name)) attributes.set(name, doubleQuoted ?? singleQuoted ?? bare ?? "");
  }
  return attributes;
}
