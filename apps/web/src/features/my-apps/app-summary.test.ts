import type { MonitoredApp, AnalysisDetails } from "@leakd/dados";
import { describe, expect, it } from "vitest";

import { summarizeApps, toAppSummary } from "./app-summary";
import { EXAMPLE_SUMMARIES } from "./example-summaries.test-helper";

const NOW = new Date("2026-12-01T12:00:00Z");

const APP: MonitoredApp = {
  id: "app-1",
  name: "Loja da Ana",
  address: "https://loja-da-ana.com.br/inicio",
  isMonitored: false,
  createdAt: NOW,
  ownership: { token: `lkd-${"0".repeat(32)}`, method: null, verifiedAt: null },
};

function analysis(change: Partial<AnalysisDetails>): AnalysisDetails {
  return {
    id: "analise-1",
    appId: "app-1",
    status: "completed",
    score: 96,
    findings: [],
    reports: [{ checkId: "secure-connection", status: "passed" }],
    unreachableReason: null,
    startedAt: new Date("2026-12-01T11:50:00Z"),
    finishedAt: new Date("2026-12-01T11:58:00Z"),
    ...change,
  };
}

describe("toAppSummary", () => {
  it("shows an app that was never checked", () => {
    expect(toAppSummary(APP, null, NOW)).toEqual({
      id: "app-1",
      name: "Loja da Ana",
      source: "link · loja-da-ana.com.br",
      score: null,
      status: "idle",
      statusLabel: "Ainda não verificado",
      lastCheck: "nunca verificado",
      analysisId: null,
      isProven: false,
      isMonitored: false,
    });
  });
});

describe("toAppSummary details", () => {
  it("tells whether the app is proven and monitored", () => {
    const proven = {
      ...APP,
      isMonitored: true,
      ownership: { ...APP.ownership, method: "dns-txt" as const, verifiedAt: NOW },
    };

    expect(toAppSummary(proven, null, NOW)).toMatchObject({
      isProven: true,
      isMonitored: true,
      statusLabel: "Ainda não verificado",
    });
  });

  it("turns the score into a status", () => {
    const statusFor = (score: number): string => toAppSummary(APP, analysis({ score }), NOW).status;

    expect([statusFor(96), statusFor(90), statusFor(71), statusFor(52)]).toEqual([
      "secure",
      "secure",
      "warning",
      "danger",
    ]);
  });

  it("shows a check in progress and an app that was out of reach", () => {
    const scanning = analysis({ status: "scanning", score: null, finishedAt: null });
    const unreachable = analysis({ status: "unreachable", score: null });

    expect(toAppSummary(APP, scanning, NOW)).toMatchObject({
      status: "scanning",
      lastCheck: "há 10 minutos",
      analysisId: "analise-1",
    });
    expect(toAppSummary(APP, unreachable, NOW)).toMatchObject({
      status: "warning",
      statusLabel: "Não abriu",
    });
  });
});

describe("toAppSummary security verdict", () => {
  it("does not mark an incomplete analysis secure", () => {
    const latest = analysis({
      score: 100,
      reports: [{ checkId: "secure-connection", status: "inconclusive" }],
    });
    expect(toAppSummary(APP, latest, NOW)).toMatchObject({
      status: "warning",
      statusLabel: "Verificação incompleta",
    });
    expect(toAppSummary(APP, analysis({ reports: [] }), NOW).status).toBe("warning");
  });
  it("prioritizes severe findings over the numeric score", () => {
    const latest = analysis({
      score: 96,
      findings: [{ checkId: "test", problemId: "test", title: "Problema", severity: "high" }],
    });
    expect(toAppSummary(APP, latest, NOW)).toMatchObject({
      status: "danger",
      statusLabel: "Precisa de atenção",
    });
  });
});

describe("summarizeApps", () => {
  it("counts the apps that need attention", () => {
    const [dangerApp, warningApp] = EXAMPLE_SUMMARIES;
    if (dangerApp === undefined || warningApp === undefined) {
      throw new Error("Faltam exemplos.");
    }

    expect(summarizeApps(EXAMPLE_SUMMARIES)).toBe("3 apps · 3 precisam de atenção agora");
    expect(summarizeApps([dangerApp, dangerApp])).toBe("2 apps · 2 precisam de atenção agora");
    expect(summarizeApps([warningApp])).toBe("1 app · 1 precisa de atenção agora");
    expect(summarizeApps([])).toBe("Nenhum app cadastrado ainda");
  });
});
