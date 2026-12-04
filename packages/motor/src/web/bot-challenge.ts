import { fail } from "../result/result";
import type { WebClient, WebResponse } from "./web-client";

/**
 * O motivo de falha quando a proteção contra robôs do app (Cloudflare, Vercel e
 * parecidos) mostrou um desafio no lugar da página: o Leakd não viu o app.
 */
export const BLOCKED_BY_APP = "blocked-by-app";

/** Cabeçalhos que os serviços de proteção mandam quando desafiam o visitante. */
const CHALLENGE_HEADERS = ["cf-mitigated", "x-vercel-mitigated"] as const;

/** Respostas que um desafio usa no lugar da página. */
const CHALLENGE_STATUSES: ReadonlySet<number> = new Set([403, 429, 503]);

/** Telas de desafio conhecidas, para quando o cabeçalho não vem. */
const CHALLENGE_PAGE =
  /Vercel Security Checkpoint|<title>\s*Just a moment\.\.\.\s*<\/title>|Attention Required! \| Cloudflare|\/cdn-cgi\/challenge-platform\//i;

/**
 * A resposta é um desafio da proteção contra robôs, não a página do app. Um desafio
 * não diz nada sobre o app: tratar como "fechado" ou "não existe" aprovaria no escuro.
 */
export function isBotChallenge(
  response: Pick<WebResponse, "status" | "headers" | "body">,
): boolean {
  const isFlagged = CHALLENGE_HEADERS.some((name) =>
    (response.headers[name] ?? "").toLowerCase().includes("challenge"),
  );
  if (isFlagged) return true;
  return CHALLENGE_STATUSES.has(response.status) && CHALLENGE_PAGE.test(response.body);
}

/**
 * A mesma porta para a internet, mas um desafio da proteção contra robôs vira falha
 * ({@link BLOCKED_BY_APP}) em vez de resposta: quem lê nunca confunde o desafio com o app.
 */
export function refuseBotChallenges(web: WebClient): WebClient {
  return {
    async fetch(request, signal) {
      const answer = await web.fetch(request, signal);
      return answer.isSuccess && isBotChallenge(answer.value) ? fail(BLOCKED_BY_APP) : answer;
    },
  };
}
