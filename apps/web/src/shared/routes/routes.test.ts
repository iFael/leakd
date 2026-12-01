import { describe, expect, it } from "vitest";

import { analysisPath, connectPlatformPath, findingPath, proveOwnershipPath } from "./routes";

describe("analysisPath", () => {
  it("builds the address of an analysis", () => {
    expect(analysisPath("abc123")).toBe("/analises/abc123");
  });

  it("escapes characters that would break the address", () => {
    expect(analysisPath("a/b?c")).toBe("/analises/a%2Fb%3Fc");
  });
});

describe("findingPath", () => {
  it("builds the address of a finding inside its analysis", () => {
    expect(findingPath("abc123", "banco-aberto")).toBe("/analises/abc123/banco-aberto");
  });
});

describe("proveOwnershipPath", () => {
  it("carries the app address in the query", () => {
    expect(proveOwnershipPath("https://meuapp.com.br")).toBe(
      "/provar?app=https%3A%2F%2Fmeuapp.com.br",
    );
  });
});

describe("connectPlatformPath", () => {
  it("carries the platform name in the query", () => {
    expect(connectPlatformPath("Cloudflare Pages")).toBe("/conectar?plataforma=Cloudflare+Pages");
  });
});
