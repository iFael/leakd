import { createHash, createHmac } from "node:crypto";

/**
 * A prova de que a volta é da mesma pessoa que saiu do Leakd (PKCE). A chave secreta é
 * tirada do estado da ligação com o segredo do app, então nada precisa ser guardado: só
 * o servidor consegue refazê-la, e o estado já vem amarrado à pessoa.
 */
export function codeVerifierFor(clientSecret: string, state: string): string {
  return createHmac("sha256", clientSecret).update(`pkce:${state}`).digest("base64url");
}

export function codeChallengeFor(verifier: string): string {
  return createHash("sha256").update(verifier).digest("base64url");
}
