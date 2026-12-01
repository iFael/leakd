import { describe, expect, it } from "vitest";

import { toAccount, toMonitoredApp, toStoredAnalysis } from "./to-records";
import type { AnalysisRow } from "./rows";

const ANALYSIS_ROW: AnalysisRow = {
  id: "analise-1",
  app_id: "app-1",
  owner_id: "pessoa-1",
  status: "completed",
  score: 96,
  findings: [],
  started_at: "2026-12-01T12:00:00Z",
  finished_at: "2026-12-01T12:03:00Z",
};

describe("toAccount and toMonitoredApp", () => {
  it("translate the database names into the contract", () => {
    expect(
      toAccount(
        { id: "pessoa-1", display_name: "Ana", has_seen_welcome: true, created_at: "" },
        "ana@exemplo.com",
      ),
    ).toEqual({
      id: "pessoa-1",
      displayName: "Ana",
      email: "ana@exemplo.com",
      hasSeenWelcome: true,
    });

    expect(
      toMonitoredApp({
        id: "app-1",
        owner_id: "pessoa-1",
        name: "Loja da Ana",
        address: "https://loja-da-ana.com.br",
        is_monitored: false,
        created_at: "2026-12-01T12:00:00Z",
      }),
    ).toEqual({
      id: "app-1",
      name: "Loja da Ana",
      address: "https://loja-da-ana.com.br",
      isMonitored: false,
      createdAt: new Date("2026-12-01T12:00:00Z"),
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
