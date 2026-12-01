import { describe, expect, it } from "vitest";

import { buildContentSecurityPolicy, STATIC_SECURITY_HEADERS } from "./security-headers";

const REQUIRED_HEADERS = [
  "Strict-Transport-Security",
  "X-Content-Type-Options",
  "Referrer-Policy",
  "Permissions-Policy",
  "X-Frame-Options",
];

describe("STATIC_SECURITY_HEADERS", () => {
  it.each(REQUIRED_HEADERS)("includes %s", (headerName) => {
    const headerNames = STATIC_SECURITY_HEADERS.map((header) => header.key);

    expect(headerNames).toContain(headerName);
  });

  it("forbids the site from being opened inside a frame", () => {
    const frameHeader = STATIC_SECURITY_HEADERS.find((header) => header.key === "X-Frame-Options");

    expect(frameHeader?.value).toBe("DENY");
  });
});

describe("buildContentSecurityPolicy", () => {
  it("allows only scripts carrying the response nonce", () => {
    const policy = buildContentSecurityPolicy({ nonce: "abc123", isDevelopment: false });

    expect(policy).toContain("script-src 'self' 'nonce-abc123' 'strict-dynamic'");
  });

  it("never allows eval in production", () => {
    const policy = buildContentSecurityPolicy({ nonce: "abc123", isDevelopment: false });

    expect(policy).not.toContain("unsafe-eval");
  });

  it("allows eval only in development", () => {
    const policy = buildContentSecurityPolicy({ nonce: "abc123", isDevelopment: true });

    expect(policy).toContain("'unsafe-eval'");
  });

  it("blocks plugins and framing by other sites", () => {
    const policy = buildContentSecurityPolicy({ nonce: "abc123", isDevelopment: false });

    expect(policy).toContain("object-src 'none'");
    expect(policy).toContain("frame-ancestors 'none'");
  });

  it("allows only the Cloudflare anti-robot frame inside the site", () => {
    const policy = buildContentSecurityPolicy({ nonce: "abc123", isDevelopment: false });

    expect(policy).toContain("frame-src https://challenges.cloudflare.com");
  });
});
