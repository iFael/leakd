import { describe, expect, it } from "vitest";

import {
  describeScore,
  describeAnalysis,
  hasSeriousFindings,
  scoreOf,
  sortBySeverity,
  summarizeFindings,
} from "./describe-analysis";
import { EXAMPLE_ANALYSIS } from "./example-analysis";
import { SECURE_EXAMPLE_ANALYSIS } from "./example-secure-analysis";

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

describe("describeAnalysis", () => {
  it("does not approve an incomplete analysis with a high score", () => {
    expect(
      describeAnalysis({ ...SECURE_EXAMPLE_ANALYSIS, inconclusiveChecks: ["Banco de dados"] }),
    ).toEqual({ status: "warning", label: "Verificação incompleta" });
  });
  it("uses the stored score and prioritizes serious findings", () => {
    expect(scoreOf({ ...EXAMPLE_ANALYSIS, score: 91 })).toBe(91);
    expect(describeAnalysis({ ...EXAMPLE_ANALYSIS, score: 91 }).status).toBe("danger");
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

describe("hasSeriousFindings", () => {
  it("is true when there is a critical or high problem", () => {
    expect(hasSeriousFindings(EXAMPLE_ANALYSIS.findings)).toBe(true);
  });

  it("is false when only light problems are left", () => {
    expect(hasSeriousFindings(SECURE_EXAMPLE_ANALYSIS.findings)).toBe(false);
    expect(hasSeriousFindings([])).toBe(false);
  });
});
