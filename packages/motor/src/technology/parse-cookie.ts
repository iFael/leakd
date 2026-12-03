import type { PageCookie } from "./site-snapshot";

/** Lê o nome e as travas de um cookie (cabeçalho Set-Cookie), deixando o valor de fora. */
export function parseCookie(header: string): PageCookie {
  const [pair = "", ...attributes] = header.split(";");
  const names = new Map<string, string>();
  for (const attribute of attributes) {
    const [name = "", value = ""] = attribute.split("=", 2);
    names.set(name.trim().toLowerCase(), value.trim().toLowerCase());
  }
  return {
    name: pair.split("=", 1)[0]?.trim() ?? "",
    isSecure: names.has("secure"),
    isHttpOnly: names.has("httponly"),
    sameSite: names.get("samesite"),
  };
}
