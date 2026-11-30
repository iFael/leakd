import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";

import { proxy } from "./proxy";

function readNonce(policy: string | null): string | undefined {
  return /'nonce-([^']+)'/.exec(policy ?? "")?.[1];
}

describe("proxy", () => {
  it("sends a Content-Security-Policy with a nonce", () => {
    const response = proxy(new NextRequest("https://leakd.com.br/"));

    const nonce = readNonce(response.headers.get("Content-Security-Policy"));

    expect(nonce).toBeDefined();
  });

  it("uses a different nonce on every response", () => {
    const firstResponse = proxy(new NextRequest("https://leakd.com.br/"));
    const secondResponse = proxy(new NextRequest("https://leakd.com.br/"));

    const firstNonce = readNonce(firstResponse.headers.get("Content-Security-Policy"));
    const secondNonce = readNonce(secondResponse.headers.get("Content-Security-Policy"));

    expect(firstNonce).not.toBe(secondNonce);
  });
});
