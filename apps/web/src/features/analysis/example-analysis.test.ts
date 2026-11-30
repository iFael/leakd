import { describe, expect, it } from "vitest";

import { EXAMPLE_ANALYSIS, findAnalysis } from "./example-analysis";

describe("findAnalysis", () => {
  it("finds the example analysis by its id", () => {
    expect(findAnalysis("exemplo")).toBe(EXAMPLE_ANALYSIS);
  });

  it("returns nothing for an unknown id", () => {
    expect(findAnalysis("outra")).toBeUndefined();
  });
});

describe("EXAMPLE_ANALYSIS", () => {
  it("gives every finding a unique id and a full guide", () => {
    const ids = EXAMPLE_ANALYSIS.findings.map((finding) => finding.id);

    expect(new Set(ids).size).toBe(ids.length);
    for (const { guide } of EXAMPLE_ANALYSIS.findings) {
      const texts = Object.values<string>({ ...guide });
      expect(texts.every((text) => text.length > 0)).toBe(true);
    }
  });
});
