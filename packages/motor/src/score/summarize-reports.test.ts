import { describe, expect, it } from "vitest";

import { failedWith, inconclusive, notApplicable, passed } from "../check/check-outcome";
import type { Finding } from "../finding/finding";
import type { CheckReport } from "../run/run-checks";
import { MAXIMUM_SCORE, PENALTY_BY_SEVERITY } from "./calculate-score";
import { summarizeReports } from "./summarize-reports";

const FINDING: Finding = {
  checkId: "secrets",
  problemId: "payment-key",
  severity: "high",
  title: "Chave exposta",
};

describe("summarizeReports", () => {
  it("scores only the findings of the checks that concluded", () => {
    const reports: CheckReport[] = [
      { checkId: "secrets", outcome: failedWith([FINDING]) },
      { checkId: "https", outcome: passed() },
    ];

    const summary = summarizeReports(reports);

    expect(summary.score).toBe(MAXIMUM_SCORE - PENALTY_BY_SEVERITY.high);
    expect(summary.findings).toEqual([FINDING]);
    expect(summary.passedCheckIds).toEqual(["https"]);
  });

  it("lists what could not be verified apart, never as passed", () => {
    const reports: CheckReport[] = [
      { checkId: "https", outcome: passed() },
      { checkId: "database", outcome: inconclusive("time-limit-reached") },
      { checkId: "storage", outcome: notApplicable("technology-not-used") },
    ];

    const summary = summarizeReports(reports);

    expect(summary.passedCheckIds).toEqual(["https"]);
    expect(summary.inconclusiveCheckIds).toEqual(["database"]);
    expect(summary.notApplicableCheckIds).toEqual(["storage"]);
  });

  it("leaves the score empty when no check could conclude", () => {
    const reports: CheckReport[] = [
      { checkId: "https", outcome: inconclusive("app-unreachable") },
      { checkId: "storage", outcome: notApplicable("technology-not-used") },
    ];

    const summary = summarizeReports(reports);

    expect(summary.score).toBeNull();
  });
});
