import { describe, expect, it } from "vitest";

import { TECHNOLOGY_CATALOG } from "./catalog/technology-catalog";
import { detectTechnologies } from "./detect-technologies";
import type { SiteSnapshot } from "./site-snapshot";

const EMPTY_SNAPSHOT: SiteSnapshot = {
  url: "https://app.example/",
  headers: {},
  cookieNames: [],
  html: "",
  resourceUrls: [],
  scripts: [],
  aliases: [],
};

const RECOGNIZED_CLUES: readonly (readonly [string, Partial<SiteSnapshot>])[] = [
  ["supabase", { scripts: ['createClient("https://abcdefghijklmnopqrst.supabase.co", key)'] }],
  ["supabase", { cookieNames: ["sb-abcdefghijklmnopqrst-auth-token"] }],
  ["firebase", { scripts: ['databaseURL:"https://meu-app.firebaseio.com"'] }],
  ["firebase-storage", { scripts: ['storageBucket:"meu-app.appspot.com"'] }],
  ["aws-s3", { resourceUrls: ["https://fotos.s3.sa-east-1.amazonaws.com/a.png"] }],
  ["google-cloud-storage", { resourceUrls: ["https://storage.googleapis.com/b/a.png"] }],
  ["azure-blob-storage", { resourceUrls: ["https://conta.blob.core.windows.net/c/a.png"] }],
  ["vercel", { headers: { "x-vercel-id": "gru1::abc" } }],
  ["vercel", { aliases: ["cname.vercel-dns.com"] }],
  ["netlify", { headers: { server: "Netlify" } }],
  ["github-pages", { aliases: ["fulano.github.io."] }],
  ["cloudflare", { headers: { "cf-ray": "8a1b2c3d4e5f-GRU" } }],
  ["nextjs", { resourceUrls: ["https://app.example/_next/static/chunks/main.js"] }],
  ["nuxt", { html: "<script>window.__NUXT__={}</script>" }],
  ["vite-dev-server", { html: '<script type="module" src="/@vite/client"></script>' }],
  ["express", { headers: { "x-powered-by": "Express" } }],
  ["php", { cookieNames: ["PHPSESSID"] }],
  ["wordpress", { html: '<link href="/wp-content/themes/a/style.css">' }],
  ["stripe", { resourceUrls: ["https://js.stripe.com/v3/"] }],
  ["google-analytics", { resourceUrls: ["https://www.googletagmanager.com/gtag/js?id=G-1"] }],
  ["sentry", { scripts: ['dsn:"https://abc@o1.ingest.us.sentry.io/2"'] }],
];

function detectedIds(snapshot: Partial<SiteSnapshot>): readonly string[] {
  return detectTechnologies({ ...EMPTY_SNAPSHOT, ...snapshot }).map((entry) => entry.technology.id);
}

describe("detectTechnologies", () => {
  it("finds nothing in an app without clues", () => {
    expect(detectTechnologies(EMPTY_SNAPSHOT)).toEqual([]);
  });

  it.each(RECOGNIZED_CLUES)("recognizes %s", (id, clues) => {
    expect(detectedIds(clues)).toContain(id);
  });

  it("says where each clue appeared, without repeating", () => {
    const [detected] = detectTechnologies({
      ...EMPTY_SNAPSHOT,
      headers: { "x-vercel-id": "gru1::abc", server: "Vercel" },
      aliases: ["cname.vercel-dns.com."],
    });

    expect(detected).toEqual({
      technology: { id: "vercel", name: "Vercel", kind: "hosting" },
      foundIn: ["header", "dns-alias"],
    });
  });

  it("adds what comes along for sure, like React under Next.js", () => {
    const detected = detectTechnologies({
      ...EMPTY_SNAPSHOT,
      html: '<script id="__NEXT_DATA__" type="application/json">{}</script>',
    });

    expect(detected.find((entry) => entry.technology.id === "react")?.foundIn).toEqual([]);
  });

  it("does not take a header value that does not match", () => {
    expect(detectedIds({ headers: { server: "Microsoft-IIS/10.0" } })).toEqual([]);
  });
});

describe("technology catalog", () => {
  it("has one entry per technology", () => {
    const ids = TECHNOLOGY_CATALOG.map((entry) => entry.technology.id);

    expect(new Set(ids).size).toBe(ids.length);
  });

  it("only implies technologies it knows", () => {
    const ids = new Set(TECHNOLOGY_CATALOG.map((entry) => entry.technology.id));
    const implied = TECHNOLOGY_CATALOG.flatMap((entry) => entry.implies ?? []);

    expect(implied.filter((id) => !ids.has(id))).toEqual([]);
  });

  it("never uses a pattern that remembers its last position", () => {
    const patterns = TECHNOLOGY_CATALOG.flatMap((entry) => entry.signals).flatMap((signal) =>
      signal.pattern === undefined ? [] : [signal.pattern],
    );

    expect(patterns.filter((pattern) => pattern.global || pattern.sticky)).toEqual([]);
  });
});
