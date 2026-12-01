import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { proxy } from "./proxy";
import { refreshSession } from "./shared/session/refresh-session";

vi.mock("./shared/session/refresh-session", () => ({ refreshSession: vi.fn() }));

const refreshSessionMock = vi.mocked(refreshSession);

function readNonce(policy: string | null): string | undefined {
  return /'nonce-([^']+)'/.exec(policy ?? "")?.[1];
}

function signedIn(isSignedIn: boolean): void {
  refreshSessionMock.mockResolvedValue({ isSignedIn });
}

describe("proxy", () => {
  beforeEach(() => {
    signedIn(true);
  });

  it("sends a Content-Security-Policy with a nonce", async () => {
    const response = await proxy(new NextRequest("https://leakd.com.br/"));

    expect(readNonce(response.headers.get("Content-Security-Policy"))).toBeDefined();
  });

  it("uses a different nonce on every response", async () => {
    const first = await proxy(new NextRequest("https://leakd.com.br/"));
    const second = await proxy(new NextRequest("https://leakd.com.br/"));

    expect(readNonce(first.headers.get("Content-Security-Policy"))).not.toBe(
      readNonce(second.headers.get("Content-Security-Policy")),
    );
  });

  it("lets a signed-in person open the panel", async () => {
    const response = await proxy(new NextRequest("https://leakd.com.br/meus-apps"));

    expect(response.headers.get("location")).toBeNull();
  });

  it("sends a signed-out person to the sign-in screen", async () => {
    signedIn(false);

    const response = await proxy(new NextRequest("https://leakd.com.br/meus-apps"));

    expect(response.headers.get("location")).toBe(
      "https://leakd.com.br/entrar?voltar=%2Fmeus-apps",
    );
  });

  it("keeps the security policy on the redirect", async () => {
    signedIn(false);

    const response = await proxy(new NextRequest("https://leakd.com.br/"));

    expect(response.headers.get("Content-Security-Policy")).toContain("nonce-");
  });

  it("lets a signed-out person open the sign-in screen", async () => {
    signedIn(false);

    const response = await proxy(new NextRequest("https://leakd.com.br/entrar"));

    expect(response.headers.get("location")).toBeNull();
  });
});

describe("proxy for someone already signed in", () => {
  beforeEach(() => {
    signedIn(true);
  });

  it("takes a signed-in person from the sign-in screen to the screen they wanted", async () => {
    const response = await proxy(
      new NextRequest("https://leakd.com.br/entrar?voltar=%2Fconfiguracoes"),
    );

    expect(response.headers.get("location")).toBe("https://leakd.com.br/configuracoes");
  });
});
