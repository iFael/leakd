import { describe, expect, it } from "vitest";

import { describeScore, scoreOf, sortBySeverity, summarizeFindings } from "./describe-analysis";
import { EXAMPLE_ANALYSIS } from "./example-analysis";

describe("describeScore", () => {
  it.each([
    [0, "danger", "Precisa de atenção"],
    [59, "danger", "Precisa de atenção"],
    [60, "warning", "Pode melhorar"],
    [84, "warning", "Pode melhorar"],
    [85, "secure", "Bem protegido"],
    [100, "secure", "Bem protegido"],
  ])("describes %i as %s", (score, status, label) => {
    expect(describeScore(score)).toEqual({ status, label });
  });
});

describe("sortBySeverity", () => {
  it("puts the most serious findings first and keeps ties in order", () => {
    const [high, otherHigh, medium] = EXAMPLE_ANALYSIS.findings;
    if (!high || !otherHigh || !medium) {
      throw new Error("The example analysis should have three findings.");
    }

    const sorted = sortBySeverity([medium, high, otherHigh]);

    expect(sorted.map((finding) => finding.id)).toEqual([high.id, otherHigh.id, medium.id]);
  });

  it("does not change the original list", () => {
    const findings = [...EXAMPLE_ANALYSIS.findings].reverse();
    const copy = [...findings];

    sortBySeverity(findings);

    expect(findings).toEqual(copy);
  });
});

describe("scoreOf", () => {
  it("scores the example analysis with the engine rules", () => {
    expect(scoreOf(EXAMPLE_ANALYSIS)).toBe(52);
  });
});

describe("summarizeFindings", () => {
  it.each([
    [0, "Não encontramos nenhum problema."],
    [1, "Encontramos 1 problema."],
    [3, "Encontramos 3 problemas."],
  ])("summarizes %i findings", (count, summary) => {
    expect(summarizeFindings(count)).toBe(summary);
  });
});
