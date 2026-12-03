import { randomBytes, timingSafeEqual } from "node:crypto";

/** O cookie que amarra a volta da plataforma à pessoa que começou a ligar a conta. */
export const CONNECTION_STATE_COOKIE = "leakd_conexao";
/** Dez minutos para autorizar na plataforma e voltar. */
export const CONNECTION_STATE_MAX_AGE_SECONDS = 600;

export function createConnectionState(): string {
  return randomBytes(32).toString("base64url");
}

/** Confere, sem vazar pelo tempo de resposta, se o estado que voltou é o que o Leakd mandou. */
export function isSameState(saved: string | undefined, returned: string | null): boolean {
  if (saved === undefined || returned === null) return false;
  const savedBytes = Buffer.from(saved);
  const returnedBytes = Buffer.from(returned);
  return savedBytes.length === returnedBytes.length && timingSafeEqual(savedBytes, returnedBytes);
}
