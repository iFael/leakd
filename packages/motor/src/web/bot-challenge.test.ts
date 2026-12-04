import { describe, expect, it } from "vitest";

import { createFakeWebClient } from "../testing/fake-clients.test-helper";
import { isBotChallenge, refuseBotChallenges } from "./bot-challenge";

function response(
  status: number,
  body: string,
  headers: Record<string, string> = {},
): { status: number; body: string; headers: Record<string, string> } {
  return { status, body, headers };
}

describe("isBotChallenge", () => {
  it("recognizes the challenge headers of the protection services", () => {
    expect(isBotChallenge(response(403, "", { "cf-mitigated": "challenge" }))).toBe(true);
    expect(isBotChallenge(response(429, "", { "x-vercel-mitigated": "Challenge" }))).toBe(true);
  });

  it("recognizes known challenge pages when the header does not come", () => {
    expect(
      isBotChallenge(response(403, "Failed to verify your browser. Vercel Security Checkpoint")),
    ).toBe(true);
    expect(isBotChallenge(response(503, "<html><title>Just a moment...</title></html>"))).toBe(
      true,
    );
    expect(
      isBotChallenge(
        response(403, '<script src="/cdn-cgi/challenge-platform/h/b/orchestrate"></script>'),
      ),
    ).toBe(true);
  });

  it("does not mistake the app's own answers for a challenge", () => {
    expect(isBotChallenge(response(403, "Acesso negado"))).toBe(false);
    expect(isBotChallenge(response(200, "Como funciona o Vercel Security Checkpoint"))).toBe(false);
    expect(isBotChallenge(response(404, "Just a moment..."))).toBe(false);
    expect(isBotChallenge(response(200, "", { "x-vercel-mitigated": "allow" }))).toBe(false);
  });
});

describe("refuseBotChallenges", () => {
  const signal = new AbortController().signal;
  const { client } = createFakeWebClient({
    "https://app.example/admin": { status: 403, body: "Vercel Security Checkpoint" },
    "https://app.example/fechado": { status: 403, body: "Acesso negado" },
    "https://app.example/lento": { failure: "time-limit-reached" },
  });
  const web = refuseBotChallenges(client);

  it("turns a challenge into a failure, never into an answer of the app", async () => {
    expect(await web.fetch({ url: "https://app.example/admin" }, signal)).toEqual({
      isSuccess: false,
      reason: "blocked-by-app",
    });
  });

  it("keeps the app's own answers and the other failures as they are", async () => {
    const closed = await web.fetch({ url: "https://app.example/fechado" }, signal);
    expect(closed.isSuccess && closed.value.status).toBe(403);
    expect(await web.fetch({ url: "https://app.example/lento" }, signal)).toEqual({
      isSuccess: false,
      reason: "time-limit-reached",
    });
  });
});
