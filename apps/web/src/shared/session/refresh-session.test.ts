import { NextRequest, NextResponse } from "next/server";
import { describe, expect, it, vi } from "vitest";

import { refreshSession } from "./refresh-session";

interface ClaimsResult {
  readonly data: object | null;
  readonly error: Error | null;
}

const answer = vi.hoisted(() => {
  const state: { current: ClaimsResult } = { current: { data: null, error: null } };
  return state;
});

vi.mock("@supabase/ssr", () => ({
  createServerClient: () => ({ auth: { getClaims: () => Promise.resolve(answer.current) } }),
}));

async function check(result: ClaimsResult): Promise<boolean> {
  answer.current = result;
  const request = new NextRequest("https://leakd.com.br/meus-apps");
  const { isSignedIn } = await refreshSession(request, NextResponse.next());
  return isSignedIn;
}

describe("refreshSession", () => {
  it("says the person is signed in when the token is valid", async () => {
    expect(await check({ data: { claims: { sub: "pessoa" } }, error: null })).toBe(true);
  });

  it("says the person is signed out when there is no session", async () => {
    expect(await check({ data: null, error: null })).toBe(false);
  });

  it("says the person is signed out when the token is rejected", async () => {
    expect(await check({ data: null, error: new Error("token inválido") })).toBe(false);
  });
});
