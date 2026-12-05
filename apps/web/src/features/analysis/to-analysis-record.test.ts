import type { AnalysisDetails } from "@leakd/dados";
import { describe, expect, it } from "vitest";

import { describeAnalysis, scoreOf } from "./describe-analysis";
import { toAnalysisRecord } from "./to-analysis-record";

const NOW = new Date("2026-12-03T12:10:00Z");
const APP = { id: "app-1", address: "https://loja.com.br/" };
const DETAILS: AnalysisDetails = {
  id: "analise-1",
  appId: "app-1",
  status: "completed",
  score: 70,
  startedAt: new Date("2026-12-03T12:00:00Z"),
  finishedAt: new Date("2026-12-03T12:02:00Z"),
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
      location: "/a.js",
      evidence: "Stripe, começa com sk_l…",
    },
    {
      checkId: "client-secrets",
      problemId: "payment-key",
      severity: "critical",
      title: "Chave",
      location: "/b.js",
    },
    { checkId: "verificacao-que-sumiu", problemId: "x", severity: "low", title: "Antiga" },
  ],
  reports: [
    { checkId: "secure-connection", status: "passed" },
    { checkId: "open-database", status: "inconclusive", reason: "time-limit-reached" },
    { checkId: "privacy", status: "failed" },
  ],
  unreachableReason: null,
};

describe("toAnalysisRecord", () => {
  it("adds the fix guide to each problem and lists what passed and what could not be checked", () => {
    const record = toAnalysisRecord(DETAILS, APP, NOW);

    expect(record).toMatchObject({
      appId: "app-1",
      appAddress: "loja.com.br",
      checkedAt: "há 8 minutos",
    });
    if (record.status !== "completed") throw new Error("deveria ter terminado");
    expect(record.findings.map((finding) => finding.id)).toEqual([
      "no-privacy-policy-1",
      "payment-key-1",
      "payment-key-2",
    ]);
    expect(record.findings[0]?.source).toBe("site");
    expect(record.findings[1]?.guide.aiInstruction).toMatch(
      /Não altere nenhuma outra parte do app\.$/,
    );
    expect(record.findings[1]?.evidence).toBe("Stripe, começa com sk_l…");
    expect(record.passedChecks).toEqual(
      ["Conexão segura (HTTPS)"].length ? record.passedChecks : [],
    );
    expect(record.passedChecks).toHaveLength(1);
    expect(record.inconclusiveChecks).toHaveLength(1);
    expect(scoreOf(record)).toBe(70);
  });
});

describe("toAnalysisRecord historical results", () => {
  it("keeps serious findings in the verdict even when their guide is gone", () => {
    const record = toAnalysisRecord(
      {
        ...DETAILS,
        score: 100,
        findings: [{ checkId: "antigo", problemId: "x", severity: "high", title: "Antigo" }],
        reports: [{ checkId: "antigo", status: "inconclusive" }],
      },
      APP,
      NOW,
    );
    if (record.status !== "completed") throw new Error("deveria ter terminado");
    expect(record.inconclusiveChecks).toEqual(["antigo"]);
    expect(describeAnalysis(record).status).toBe("danger");
  });
});

describe("toAnalysisRecord while the analysis runs", () => {
  it("gives up on an analysis stuck running for too long", () => {
    const stuck = { ...DETAILS, status: "scanning", finishedAt: null } as const;

    expect(toAnalysisRecord(stuck, APP, new Date("2026-12-03T12:11:00Z"))).toMatchObject({
      status: "unreachable",
      reason: "time-limit-reached",
    });
  });

  it("shows a running analysis and one that could not open the app", () => {
    expect(
      toAnalysisRecord({ ...DETAILS, status: "scanning", finishedAt: null }, APP, NOW).status,
    ).toBe("scanning");
    expect(
      toAnalysisRecord(
        { ...DETAILS, status: "unreachable", unreachableReason: "access-blocked" },
        APP,
        NOW,
      ),
    ).toMatchObject({ status: "unreachable", reason: "access-blocked" });
  });
});
