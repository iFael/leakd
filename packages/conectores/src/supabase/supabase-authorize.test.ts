import { createHash } from "node:crypto";

import { describe, expect, it } from "vitest";

import {
  CALLBACK,
  fakeSupabase,
  formOf,
  GRANT,
  issueTokens,
  json,
  on,
  signal,
} from "./fake-supabase.test-helper";

const organizations = (body: unknown): ReturnType<typeof on> =>
  on("GET", "/v1/organizations", () => json(body));

function challengeOf(verifier: string): string {
  return createHash("sha256").update(verifier).digest("base64url");
}

describe("Supabase connector, sending the person to authorize", () => {
  it("asks for a code tied to the state, with the PKCE proof and the return address", () => {
    const { connector } = fakeSupabase();

    const url = new URL(connector.authorizationUrl("estado-1"));

    expect(url.origin + url.pathname).toBe("https://api.supabase.com/v1/oauth/authorize");
    expect(url.searchParams.get("client_id")).toBe("cliente-de-teste");
    expect(url.searchParams.get("response_type")).toBe("code");
    expect(url.searchParams.get("state")).toBe("estado-1");
    expect(url.searchParams.get("code_challenge_method")).toBe("S256");
    expect(url.searchParams.get("redirect_uri")).toBe(
      "https://leakd.test/conectar/supabase/retorno",
    );
  });

  it("gives each state its own proof", () => {
    const { connector } = fakeSupabase();
    const challenge = (state: string): string | null =>
      new URL(connector.authorizationUrl(state)).searchParams.get("code_challenge");

    expect(challenge("estado-1")).not.toBe(challenge("estado-2"));
    expect(challenge("estado-1")).toBe(challenge("estado-1"));
  });
});

describe("Supabase connector, linking the organization", () => {
  it("trades the code with the proof that matches the challenge sent out", async () => {
    const { connector, calls } = fakeSupabase(
      issueTokens,
      organizations([{ slug: "org-ana", name: "Org da Ana" }]),
    );

    const grant = await connector.completeAuthorization(CALLBACK, signal);

    expect(grant).toEqual({ isSuccess: true, value: GRANT });
    const form = formOf(calls[0]);
    expect(form).toMatchObject({
      grant_type: "authorization_code",
      code: "codigo-da-volta",
      redirect_uri: "https://leakd.test/conectar/supabase/retorno",
    });
    const sentChallenge = new URL(connector.authorizationUrl("estado")).searchParams.get(
      "code_challenge",
    );
    expect(challengeOf(form.code_verifier ?? "")).toBe(sentChallenge);
    expect(calls[0]?.headers.authorization).toBe(
      `Basic ${Buffer.from("cliente-de-teste:segredo-de-teste").toString("base64")}`,
    );
  });

  it("keeps a generic name when the organization has none", async () => {
    const { connector } = fakeSupabase(issueTokens, organizations([{ id: "org-ana" }]));

    const grant = await connector.completeAuthorization(CALLBACK, signal);

    expect(grant).toEqual({
      isSuccess: true,
      value: { ...GRANT, accountLabel: "Organização no Supabase" },
    });
  });
});

describe("Supabase connector, refusing a link", () => {
  it("refuses a return without state or with a strange code, before calling Supabase", async () => {
    const { connector, calls } = fakeSupabase(issueTokens);

    for (const callback of [
      new Map([["code", "codigo"]]),
      new Map([...CALLBACK, ["code", "codigo com espaço"]]),
    ]) {
      await expect(connector.completeAuthorization(callback, signal)).resolves.toEqual({
        isSuccess: false,
        reason: "authorization-refused",
      });
    }
    expect(calls).toHaveLength(0);
  });

  it("refuses a code Supabase does not accept", async () => {
    const { connector } = fakeSupabase(
      on("POST", "/v1/oauth/token", () => json({ error: "invalid_grant" }, 400)),
    );

    await expect(connector.completeAuthorization(CALLBACK, signal)).resolves.toEqual({
      isSuccess: false,
      reason: "authorization-refused",
    });
  });

  it("does not link when no organization comes back", async () => {
    const { connector } = fakeSupabase(issueTokens, organizations([]));

    await expect(connector.completeAuthorization(CALLBACK, signal)).resolves.toEqual({
      isSuccess: false,
      reason: "unexpected-response",
    });
  });
});
