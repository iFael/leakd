import { describe, expect, it } from "vitest";

import { EXAMPLE_ANALYSIS } from "./example-analysis";
import { SECURE_EXAMPLE_ANALYSIS } from "./example-secure-analysis";
import { UNREACHABLE_EXAMPLE_ANALYSIS, findAnalysis } from "./find-analysis";

describe("findAnalysis", () => {
  it.each([
    ["exemplo", EXAMPLE_ANALYSIS],
    ["loja-da-ana", SECURE_EXAMPLE_ANALYSIS],
    ["fora-do-ar", UNREACHABLE_EXAMPLE_ANALYSIS],
  ])("finds the %s analysis by its id", (id, analysis) => {
    expect(findAnalysis(id)).toBe(analysis);
  });

  it("returns nothing for an unknown id", () => {
    expect(findAnalysis("outra")).toBeUndefined();
  });
});

describe.each([
  ["EXAMPLE_ANALYSIS", EXAMPLE_ANALYSIS],
  ["SECURE_EXAMPLE_ANALYSIS", SECURE_EXAMPLE_ANALYSIS],
])("%s", (_name, analysis) => {
  it("gives every finding a unique id and a full guide", () => {
    const ids = analysis.findings.map((finding) => finding.id);

    expect(new Set(ids).size).toBe(ids.length);
    for (const { guide } of analysis.findings) {
      const texts = Object.values<string>({ ...guide });
      expect(texts.every((text) => text.length > 0)).toBe(true);
    }
  });
});
