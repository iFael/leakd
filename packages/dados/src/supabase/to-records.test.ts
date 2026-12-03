import { describe, expect, it } from "vitest";

import { toAccount, toMonitoredApp, toStoredAnalysis } from "./to-records";
import type { AnalysisRow, AppRow } from "./rows";

const TOKEN = `lkd-${"0".repeat(32)}`;

const APP_ROW: AppRow = {
  id: "app-1",
  owner_id: "pessoa-1",
  name: "Loja da Ana",
  address: "https://loja-da-ana.com.br",
  is_monitored: false,
  created_at: "2026-12-01T12:00:00Z",
  ownership_token: TOKEN,
  ownership_method: null,
  ownership_verified_at: null,
};

const ANALYSIS_ROW: AnalysisRow = {
  id: "analise-1",
  app_id: "app-1",
  owner_id: "pessoa-1",
  status: "completed",
  score: 96,
  findings: [],
  reports: [],
  unreachable_reason: null,
  started_at: "2026-12-01T12:00:00Z",
  finished_at: "2026-12-01T12:03:00Z",
};

describe("toAccount and toMonitoredApp", () => {
  it("translate the database names into the contract", () => {
    expect(
      toAccount(
        {
          id: "pessoa-1",
          display_name: "Ana",
          has_seen_welcome: true,
          created_at: "",
          alert_new_problem_email: true,
          alert_weekly_summary: true,
        },
        "ana@exemplo.com",
      ),
    ).toEqual({
      id: "pessoa-1",
      displayName: "Ana",
      email: "ana@exemplo.com",
      hasSeenWelcome: true,
      alerts: { newProblemEmail: true, weeklySummary: true },
    });

    expect(toMonitoredApp(APP_ROW)).toEqual({
      id: "app-1",
      name: "Loja da Ana",
      address: "https://loja-da-ana.com.br",
      isMonitored: false,
      createdAt: new Date("2026-12-01T12:00:00Z"),
      ownership: { token: TOKEN, method: null, verifiedAt: null },
    });
  });
});

describe("ownership proof", () => {
  it("brings the proof the engine confirmed", () => {
    const app = toMonitoredApp({
      ...APP_ROW,
      ownership_method: "dns-txt",
      ownership_verified_at: "2026-12-02T20:00:00Z",
    });

    expect(app.ownership).toEqual({
      token: TOKEN,
      method: "dns-txt",
      verifiedAt: new Date("2026-12-02T20:00:00Z"),
    });
  });

  it.each([
    [
      "unknown method",
      { ownership_method: "telefone", ownership_verified_at: "2026-12-02T20:00:00Z" },
    ],
    ["method without date", { ownership_method: "meta-tag", ownership_verified_at: null }],
  ])("treats a %s as not proven yet", (_case, columns) => {
    expect(toMonitoredApp({ ...APP_ROW, ...columns }).ownership).toEqual({
      token: TOKEN,
      method: null,
      verifiedAt: null,
    });
  });
});

describe("toStoredAnalysis", () => {
  it("translates a finished analysis", () => {
    expect(toStoredAnalysis(ANALYSIS_ROW)).toEqual({
      isSuccess: true,
      value: {
        id: "analise-1",
        appId: "app-1",
        status: "completed",
        score: 96,
        startedAt: new Date("2026-12-01T12:00:00Z"),
        finishedAt: new Date("2026-12-01T12:03:00Z"),
      },
    });
  });

  it("keeps an unfinished analysis without an end date", () => {
    const result = toStoredAnalysis({
      ...ANALYSIS_ROW,
      status: "scanning",
      score: null,
      finished_at: null,
    });

    expect(result.isSuccess && result.value.finishedAt).toBeNull();
  });

  it("refuses a status it does not know", () => {
    expect(toStoredAnalysis({ ...ANALYSIS_ROW, status: "hackeado" })).toEqual({
      isSuccess: false,
      reason: "Situação de análise desconhecida: hackeado",
    });
  });
});
