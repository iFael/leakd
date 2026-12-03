import { createPrivateKey } from "node:crypto";

const PEM = /-----BEGIN ([A-Z ]+)-----([\s\S]*?)-----END \1-----/;
const PEM_LINE_LENGTH = 64;

/**
 * Deixa a chave privada do app no formato que o Node lê, do jeito que vier do painel:
 * com "\n" escrito no lugar da quebra, com espaços no lugar das quebras, com aspas em
 * volta ou com o arquivo .pem inteiro em base64. Devolve nada se não for uma chave válida.
 */
export function normalizePrivateKey(raw: string): string | undefined {
  const text = raw.includes("-----BEGIN") ? raw : decodeBase64(raw);
  const match = PEM.exec(text.replaceAll("\\n", "\n"));
  if (match === null) return undefined;
  const [, label = "", body = ""] = match;
  const base64 = body.replace(/[^A-Za-z0-9+/=]/g, "");
  const lines = base64.match(new RegExp(`.{1,${String(PEM_LINE_LENGTH)}}`, "g")) ?? [];
  const pem = `-----BEGIN ${label}-----\n${lines.join("\n")}\n-----END ${label}-----\n`;
  return isPrivateKey(pem) ? pem : undefined;
}

function decodeBase64(raw: string): string {
  return Buffer.from(raw.trim(), "base64").toString("utf8");
}

function isPrivateKey(pem: string): boolean {
  try {
    createPrivateKey(pem);
    return true;
  } catch {
    return false;
  }
}
