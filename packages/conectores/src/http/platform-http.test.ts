import { describe, expect, it } from "vitest";

import type { PlatformHttpSettings } from "./platform-http";
import { createPlatformHttp, readJson } from "./platform-http";

const SETTINGS: PlatformHttpSettings = {
  allowedOrigins: ["https://api.plataforma.example", "https://codigo.plataforma.example"],
  maximumBytes: 64,
  timeLimitMs: 1_000,
};

interface Call {
  readonly url: string;
  readonly init: RequestInit;
}

function fakeFetch(answer: (url: string) => Response) {
  const calls: Call[] = [];
  const fetchPage = (input: string | URL | Request, init?: RequestInit) => {
    const url = input instanceof URL ? input.href : typeof input === "string" ? input : input.url;
    calls.push({ url, init: init ?? {} });
    return Promise.resolve(answer(url));
  };
  return { calls, fetchPage };
}

const signal = new AbortController().signal;

describe("createPlatformHttp", () => {
  it("returns status, headers and body from the platform API", async () => {
    const { fetchPage, calls } = fakeFetch(
      () => new Response('{"ok":true}', { status: 200, headers: { "X-Total": "1" } }),
    );

    const result = await createPlatformHttp(SETTINGS, fetchPage)(
      { url: "https://api.plataforma.example/projetos", headers: { authorization: "x" } },
      signal,
    );

    expect(result.isSuccess && readJson(result.value)).toEqual({ ok: true });
    expect(result.isSuccess && result.value.headers.get("x-total")).toBe("1");
    expect(calls[0]?.init.headers).toEqual({ "user-agent": "LeakdBot", authorization: "x" });
  });

  it("never calls an address outside the platform", async () => {
    const { fetchPage, calls } = fakeFetch(() => new Response("{}"));

    const result = await createPlatformHttp(SETTINGS, fetchPage)(
      { url: "https://outro-site.example/" },
      signal,
    );

    expect(result).toEqual({ isSuccess: false, reason: "unexpected-response" });
    expect(calls).toEqual([]);
  });
});

describe("createPlatformHttp redirects", () => {
  it("follows a redirect inside the platform, without the credentials", async () => {
    const { fetchPage, calls } = fakeFetch((url) =>
      url.startsWith("https://api.")
        ? new Response(null, {
            status: 302,
            headers: { location: "https://codigo.plataforma.example/pacote" },
          })
        : new Response("conteudo"),
    );

    const result = await createPlatformHttp(SETTINGS, fetchPage)(
      { url: "https://api.plataforma.example/pacote", headers: { authorization: "segredo" } },
      signal,
    );

    expect(result.isSuccess && new TextDecoder().decode(result.value.bytes)).toBe("conteudo");
    expect(calls[1]?.init.headers).toEqual({ "user-agent": "LeakdBot" });
  });

  it("refuses a redirect that leaves the platform", async () => {
    const { fetchPage, calls } = fakeFetch(
      () => new Response(null, { status: 301, headers: { location: "http://169.254.169.254/" } }),
    );

    const result = await createPlatformHttp(SETTINGS, fetchPage)(
      { url: "https://api.plataforma.example/" },
      signal,
    );

    expect(result).toEqual({ isSuccess: false, reason: "unexpected-response" });
    expect(calls).toHaveLength(1);
  });
});

describe("createPlatformHttp redirect loops", () => {
  it("stops a redirect loop", async () => {
    const { fetchPage } = fakeFetch(
      () =>
        new Response(null, {
          status: 302,
          headers: { location: "https://api.plataforma.example/de-novo" },
        }),
    );

    const result = await createPlatformHttp(SETTINGS, fetchPage)(
      { url: "https://api.plataforma.example/" },
      signal,
    );

    expect(result).toEqual({ isSuccess: false, reason: "unexpected-response" });
  });
});

describe("createPlatformHttp limits", () => {
  it("stops reading an answer bigger than the limit", async () => {
    const { fetchPage } = fakeFetch(() => new Response("x".repeat(65)));

    const result = await createPlatformHttp(SETTINGS, fetchPage)(
      { url: "https://api.plataforma.example/" },
      signal,
    );

    expect(result).toEqual({ isSuccess: false, reason: "too-large" });
  });

  it("gives up on a platform that never answers", async () => {
    const fetchPage = ((_url: URL, init: RequestInit) =>
      new Promise((_resolve, reject) => {
        init.signal?.addEventListener("abort", () => {
          reject(new Error("cancelado"));
        });
      })) as unknown as typeof fetch;

    const result = await createPlatformHttp({ ...SETTINGS, timeLimitMs: 20 }, fetchPage)(
      { url: "https://api.plataforma.example/" },
      signal,
    );

    expect(result).toEqual({ isSuccess: false, reason: "time-limit-reached" });
  });

  it("reports a platform that is down", async () => {
    const fetchPage = (() => Promise.reject(new Error("sem rede"))) as unknown as typeof fetch;

    const result = await createPlatformHttp(SETTINGS, fetchPage)(
      { url: "https://api.plataforma.example/", method: "POST", body: "{}" },
      signal,
    );

    expect(result).toEqual({ isSuccess: false, reason: "platform-unavailable" });
  });

  it("reads nothing from a body that is not JSON", () => {
    expect(readJson({ status: 200, headers: new Map(), bytes: new Uint8Array([123]) })).toBe(
      undefined,
    );
  });
});
