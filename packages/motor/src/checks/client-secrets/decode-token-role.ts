// Um token JWT: três partes em base64url. Tamanhos limitados, o texto vem do app analisado.
const JWT = /\beyJ[A-Za-z0-9_-]{10,500}\.eyJ[A-Za-z0-9_-]{10,2000}\.[A-Za-z0-9_-]{10,1000}/g;
const BASE64URL_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";

/** Os tokens JWT escritos no texto, cada um com o papel que diz ter ("role"). */
export function findTokenRoles(
  text: string,
): readonly { readonly token: string; readonly role: string }[] {
  const tokens: { token: string; role: string }[] = [];
  for (const [token] of text.matchAll(JWT)) {
    const role = readRole(token.split(".")[1] ?? "");
    if (role !== undefined) tokens.push({ token, role });
  }
  return tokens;
}

function readRole(payload: string): string | undefined {
  try {
    const content: unknown = JSON.parse(decodeBase64Url(payload));
    if (typeof content !== "object" || content === null || !("role" in content)) return undefined;
    return typeof content.role === "string" ? content.role : undefined;
  } catch {
    return undefined;
  }
}

/** Decodifica base64url para texto (só ASCII importa aqui), sem depender do ambiente. */
function decodeBase64Url(encoded: string): string {
  let bits = 0;
  let bitCount = 0;
  let text = "";
  for (const character of encoded) {
    const value = BASE64URL_ALPHABET.indexOf(character);
    if (value < 0) break;
    bits = (bits << 6) | value;
    bitCount += 6;
    if (bitCount >= 8) {
      bitCount -= 8;
      text += String.fromCodePoint((bits >> bitCount) & 0xff);
      bits &= (1 << bitCount) - 1;
    }
  }
  return text;
}
