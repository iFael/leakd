const ALLOWED_PROTOCOLS = new Set(["http:", "https:"]);

/**
 * Transforma o que a pessoa digitou num endereço completo, aceitando
 * "meuapp.com.br" sem o "https://". Devolve undefined se não for um endereço de site.
 */
export function normalizeAppAddress(input: string): string | undefined {
  const trimmed = input.trim();
  if (trimmed === "") {
    return undefined;
  }
  const withProtocol = /^[a-z]+:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  const url = URL.parse(withProtocol);
  if (!url || !ALLOWED_PROTOCOLS.has(url.protocol) || !url.hostname.includes(".")) {
    return undefined;
  }
  return url.origin;
}
