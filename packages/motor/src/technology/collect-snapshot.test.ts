import { describe, expect, it } from "vitest";

import { collectSnapshot, extractResourceUrls, MAXIMUM_SCRIPTS_READ } from "./collect-snapshot";
import { createFakeDnsClient, createFakeWebClient } from "../testing/fake-clients.test-helper";

const PAGE = "https://app.example/";
const signal = new AbortController().signal;

describe("collectSnapshot", () => {
  it("gathers headers, cookie names, links, own scripts and DNS aliases", async () => {
    const { client } = createFakeWebClient({
      [PAGE]: {
        headers: { server: "Vercel" },
        cookies: ["sessao=segredo; HttpOnly"],
        body: '<script src="/app.js"></script><script src="https://js.stripe.com/v3/"></script>',
      },
      "https://app.example/app.js": { body: "supabase" },
    });
    const dns = createFakeDnsClient({ "app.example": ["cname.vercel-dns.com."] });

    const result = await collectSnapshot({ target: { url: PAGE }, web: client, dns, signal });

    expect(result).toEqual({
      isSuccess: true,
      value: {
        url: PAGE,
        status: 200,
        redirects: [],
        headers: { server: "Vercel" },
        cookies: [{ name: "sessao", isSecure: false, isHttpOnly: true, sameSite: undefined }],
        html: expect.any(String) as unknown,
        resourceUrls: ["https://app.example/app.js", "https://js.stripe.com/v3/"],
        scripts: [{ url: "https://app.example/app.js", content: "supabase" }],
        aliases: ["cname.vercel-dns.com."],
      },
    });
  });

  it("reports why the page could not be read", async () => {
    const { client } = createFakeWebClient({});

    const result = await collectSnapshot({
      target: { url: PAGE },
      web: client,
      dns: createFakeDnsClient({}),
      signal,
    });

    expect(result).toEqual({ isSuccess: false, reason: "unreachable" });
  });
});

describe("collectSnapshot limits", () => {
  it("reads only a few of the app's own scripts and skips the ones that fail", async () => {
    const scripts = Array.from({ length: MAXIMUM_SCRIPTS_READ + 5 }, (_, index) => index);
    const { client, visited } = createFakeWebClient({
      [PAGE]: {
        body: scripts.map((index) => `<script src="/s${String(index)}.js"></script>`).join(""),
      },
      "https://app.example/s0.js": { status: 404, body: "não achei" },
    });

    const result = await collectSnapshot({
      target: { url: PAGE },
      web: client,
      dns: createFakeDnsClient({}),
      signal,
    });

    expect(visited).toHaveLength(1 + MAXIMUM_SCRIPTS_READ);
    expect(result.isSuccess && result.value.scripts).toEqual([]);
    expect(result.isSuccess && result.value.aliases).toEqual([]);
  });
});

describe("extractResourceUrls", () => {
  it("completes relative links and keeps only web addresses, once each", () => {
    const html = [
      '<a href="/sobre">',
      "<img src='https://cdn.example/a.png'>",
      '<a href="/sobre">',
      '<a href="mailto:oi@app.example">',
      '<a href="javascript:void(0)">',
      '<a href="http://[broken">',
    ].join("");

    expect(extractResourceUrls(html, PAGE)).toEqual([
      "https://app.example/sobre",
      "https://cdn.example/a.png",
    ]);
  });

  it("reads a hostile page quickly", () => {
    // Texto feito para travar uma leitura mal escrita: aspas que nunca fecham.
    // Uma leitura correta passa por ele em milissegundos; uma mal escrita levaria minutos.
    const html = `src="${"a".repeat(1_000_000)}${"href=        ".repeat(80_000)}`;
    const startedAt = performance.now();

    extractResourceUrls(html, PAGE);

    expect(performance.now() - startedAt).toBeLessThan(1_000);
  });
});
