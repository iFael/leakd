import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it, vi } from "vitest";

import { completeSignIn } from "./complete-sign-in";

function fakeSupabase(error: Error | null, isSignedIn = false) {
  const exchangeCodeForSession = vi.fn().mockResolvedValue({ error });
  const verifyOtp = vi.fn().mockResolvedValue({ error });
  const getClaims = vi
    .fn()
    .mockResolvedValue(
      isSignedIn ? { data: { claims: {} }, error: null } : { data: null, error: null },
    );
  const client = {
    auth: { exchangeCodeForSession, verifyOtp, getClaims },
  } as unknown as SupabaseClient;
  return { client, exchangeCodeForSession, verifyOtp };
}

describe("completeSignIn", () => {
  it("finishes a Google or GitHub sign-in", async () => {
    const { client, exchangeCodeForSession } = fakeSupabase(null);

    const path = await completeSignIn(client, new URLSearchParams({ code: "abc" }));

    expect(exchangeCodeForSession).toHaveBeenCalledWith("abc");
    expect(path).toBe("/meus-apps");
  });

  it("finishes a sign-in from the e-mail button", async () => {
    const { client, verifyOtp } = fakeSupabase(null);
    const params = new URLSearchParams({ token_hash: "h", type: "email", voltar: "/planos" });

    const path = await completeSignIn(client, params);

    expect(verifyOtp).toHaveBeenCalledWith({ token_hash: "h", type: "email" });
    expect(path).toBe("/planos");
  });

  it("shows the expired link screen when the link no longer works", async () => {
    const { client } = fakeSupabase(new Error("expirado"));

    const path = await completeSignIn(
      client,
      new URLSearchParams({ token_hash: "h", type: "email" }),
    );

    expect(path).toBe("/entrar/link-vencido");
  });

  it("shows the expired link screen for a broken address", async () => {
    const { client } = fakeSupabase(null);

    const path = await completeSignIn(client, new URLSearchParams({ type: "qualquer" }));

    expect(path).toBe("/entrar/link-vencido");
  });

  it("shows the expired link screen when Google or GitHub refuse", async () => {
    const { client } = fakeSupabase(new Error("negado"));

    expect(await completeSignIn(client, new URLSearchParams({ code: "x" }))).toBe(
      "/entrar/link-vencido",
    );
  });

  it("goes on to the app when the link was already used by the same person", async () => {
    const { client } = fakeSupabase(new Error("ja usado"), true);
    const params = new URLSearchParams({ token_hash: "h", type: "email", voltar: "/planos" });

    expect(await completeSignIn(client, params)).toBe("/planos");
  });
});
