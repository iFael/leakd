import { createSign } from "node:crypto";

/** O GitHub aceita no máximo 10 minutos; 1 minuto para trás cobre relógio adiantado. */
const VALID_FOR_SECONDS = 9 * 60;
const CLOCK_SKEW_SECONDS = 60;

/**
 * A assinatura do próprio app (JWT), que só serve para pedir o acesso de 1 hora de uma
 * instalação. Vale 9 minutos e nunca é guardada.
 */
export function createAppJwt(clientId: string, privateKey: string, now: Date): string {
  const issuedAt = Math.floor(now.getTime() / 1000) - CLOCK_SKEW_SECONDS;
  const header = toBase64Url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const payload = toBase64Url(
    JSON.stringify({ iat: issuedAt, exp: issuedAt + VALID_FOR_SECONDS, iss: clientId }),
  );
  const signature = createSign("RSA-SHA256").update(`${header}.${payload}`).sign(privateKey);
  return `${header}.${payload}.${signature.toString("base64url")}`;
}

function toBase64Url(text: string): string {
  return Buffer.from(text).toString("base64url");
}
