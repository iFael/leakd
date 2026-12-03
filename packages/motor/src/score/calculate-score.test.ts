import { describe, expect, it } from "vitest";

import type { Finding, Severity } from "../finding/finding";
import { SEVERITIES } from "../finding/finding";
import {
  calculateScore,
  MAXIMUM_SCORE,
  MINIMUM_SCORE,
  PENALTY_BY_SEVERITY,
} from "./calculate-score";

function createFinding(severity: Severity): Finding {
  return { checkId: "example-check", problemId: "example", severity, title: "Problema de exemplo" };
}

describe("calculateScore", () => {
  it("returns the maximum score when there are no findings", () => {
    const score = calculateScore([]);

    expect(score).toBe(MAXIMUM_SCORE);
  });

  it("subtracts the penalty of each finding by severity", () => {
    const findings = [createFinding("high"), createFinding("low")];

    const score = calculateScore(findings);

    expect(score).toBe(MAXIMUM_SCORE - PENALTY_BY_SEVERITY.high - PENALTY_BY_SEVERITY.low);
  });

  it("never goes below the minimum score", () => {
    const findings = [
      createFinding("critical"),
      createFinding("critical"),
      createFinding("critical"),
    ];

    const score = calculateScore(findings);

    expect(score).toBe(MINIMUM_SCORE);
  });

  it("penalizes more severe findings more heavily", () => {
    const criticalScore = calculateScore([createFinding("critical")]);
    const mediumScore = calculateScore([createFinding("medium")]);

    expect(criticalScore).toBeLessThan(mediumScore);
  });

  it("orders penalties from the most to the least severe", () => {
    const penalties = SEVERITIES.map((severity) => PENALTY_BY_SEVERITY[severity]);

    const sortedPenalties = [...penalties].sort((first, second) => second - first);

    expect(penalties).toEqual(sortedPenalties);
  });
});
