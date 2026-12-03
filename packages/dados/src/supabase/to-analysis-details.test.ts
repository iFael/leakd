import { describe, expect, it } from "vitest";

import type { AnalysisRow } from "./rows";
import { toAnalysisDetails } from "./to-analysis-details";

const ROW: AnalysisRow = {
  id: "analise-1",
  app_id: "app-1",
  owner_id: "pessoa-1",
  status: "completed",
  score: 70,
  findings: [
    {
      checkId: "privacy",
      problemId: "no-privacy-policy",
      severity: "medium",
      title: "Sem política",
    },
    {
      checkId: "client-secrets",
      problemId: "payment-key",
      severity: "critical",
      title: "Chave",
      location: "/",
      evidence: "Stripe, começa com sk_l…",
    },
    { checkId: "x", problemId: "y", severity: "gravíssimo", title: "estranho" },
    "texto solto",
  ],
  reports: [
    { checkId: "privacy", status: "failed" },
    { checkId: "open-database", status: "inconclusive", reason: "time-limit-reached" },
    { checkId: "z", status: "talvez" },
  ],
  unreachable_reason: null,
  started_at: "2026-12-03T12:00:00Z",
  finished_at: "2026-12-03T12:02:00Z",
};

describe("toAnalysisDetails", () => {
  it("keeps the problems and reports it understands and leaves strange items out", () => {
    const details = toAnalysisDetails(ROW);

    expect(details.isSuccess && details.value.findings.map((finding) => finding.problemId)).toEqual(
      ["no-privacy-policy", "payment-key"],
    );
    expect(details.isSuccess && details.value.findings[1]).toMatchObject({
      location: "/",
      evidence: "Stripe, começa com sk_l…",
    });
    expect(details.isSuccess && details.value.reports).toEqual([
      { checkId: "privacy", status: "failed" },
      { checkId: "open-database", status: "inconclusive", reason: "time-limit-reached" },
    ]);
  });

  it("reads an analysis that could not open the app", () => {
    const details = toAnalysisDetails({
      ...ROW,
      status: "unreachable",
      score: null,
      findings: {},
      reports: [],
      unreachable_reason: "access-blocked",
    });

    expect(details.isSuccess && details.value).toMatchObject({
      findings: [],
      unreachableReason: "access-blocked",
    });
  });

  it("refuses an unknown status", () => {
    expect(toAnalysisDetails({ ...ROW, status: "estranha" }).isSuccess).toBe(false);
  });
});
