import { describe, expect, it } from "vitest";

import { failedWith, inconclusive, notApplicable, passed } from "../../check/check-outcome";
import { createFinding } from "../../finding/finding";
import { findFirst, readJson } from "./read-json";
import { mergeOutcomes } from "./merge-outcomes";

const FINDING = createFinding("exemplo", { id: "x", severity: "high", title: "Exemplo" });

describe("mergeOutcomes", () => {
  it("puts problems first, then unfinished work, then passes", () => {
    expect(
      mergeOutcomes([passed(), failedWith([FINDING]), inconclusive("time-limit-reached")]),
    ).toEqual(failedWith([FINDING]));
    expect(mergeOutcomes([passed(), inconclusive("time-limit-reached")])).toEqual(
      inconclusive("time-limit-reached"),
    );
    expect(mergeOutcomes([passed(), notApplicable("technology-not-used")])).toEqual(passed());
    expect(mergeOutcomes([])).toEqual(notApplicable("technology-not-used"));
  });
});

describe("JSON and text helpers", () => {
  it("never breaks on text that is not JSON and finds the first match", () => {
    expect(readJson("{")).toBeUndefined();
    expect(readJson('{"a":1}')).toEqual({ a: 1 });
    expect(findFirst(["nada", "id=42", "id=7"], /id=(\d+)/)).toBe("42");
    expect(findFirst([], /x/)).toBeUndefined();
  });
});
