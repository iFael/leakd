/** Lê um texto como JSON sem nunca quebrar: o texto vem do app analisado. */
export function readJson(text: string): unknown {
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return undefined;
  }
}

/** Os textos do próprio app onde endereços e chaves aparecem: a página e os scripts lidos. */
export function appTexts(site: {
  readonly html: string;
  readonly scripts: readonly { readonly content: string }[];
}): readonly string[] {
  return [site.html, ...site.scripts.map((script) => script.content)];
}

/** O primeiro trecho que casa com o padrão (grupo 1) em qualquer um dos textos. */
export function findFirst(texts: readonly string[], pattern: RegExp): string | undefined {
  for (const text of texts) {
    const match = pattern.exec(text)?.[1];
    if (match !== undefined) return match;
  }
  return undefined;
}
