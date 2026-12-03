/** Um token JWT de teste com o papel ("role") pedido, montado na hora. A assinatura é falsa. */
export function jwtWithRole(role: string): string {
  const encode = (value: object): string => toBase64Url(JSON.stringify(value));
  return [
    encode({ alg: "HS256", typ: "JWT" }),
    encode({ iss: "supabase", role }),
    "assinatura0",
  ].join(".");
}

const BASE64URL = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";

/** Base64url sem preenchimento, só para os testes montarem tokens (texto ASCII). */
export function toBase64Url(text: string): string {
  let encoded = "";
  for (let index = 0; index < text.length; index += 3) {
    const bytes = [0, 1, 2].map((offset) => text.charCodeAt(index + offset));
    const [first = 0, second = Number.NaN, third = Number.NaN] = bytes;
    const chunk = (first << 16) | ((second || 0) << 8) | (third || 0);
    const characters = Number.isNaN(second) ? 2 : Number.isNaN(third) ? 3 : 4;
    for (let position = 0; position < characters; position += 1) {
      encoded += BASE64URL[(chunk >> (18 - position * 6)) & 63] ?? "";
    }
  }
  return encoded;
}
