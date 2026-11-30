import { describe, expect, it } from "vitest";

import { analysisPath, findingPath } from "./routes";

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
