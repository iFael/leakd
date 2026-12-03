import { describe, expect, it } from "vitest";

import type { Finding } from "../finding/finding";
import { failedWith, inconclusive, notApplicable, passed } from "./check-outcome";

const FINDING: Finding = {
  checkId: "example-check",
  problemId: "example",
  severity: "high",
  title: "Problema",
};

describe("check outcome", () => {
  it("creates a passed outcome", () => {
    expect(passed()).toEqual({ status: "passed" });
  });

  it("creates a failed outcome carrying the findings", () => {
    expect(failedWith([FINDING])).toEqual({ status: "failed", findings: [FINDING] });
  });

  it("treats a failure without findings as passed", () => {
    expect(failedWith([])).toEqual({ status: "passed" });
  });

  it("creates a not applicable outcome with the reason", () => {
    expect(notApplicable("technology-not-used")).toEqual({
      status: "not-applicable",
      reason: "technology-not-used",
    });
  });

  it("creates an inconclusive outcome with the reason", () => {
    expect(inconclusive("app-unreachable")).toEqual({
      status: "inconclusive",
      reason: "app-unreachable",
    });
  });
});
