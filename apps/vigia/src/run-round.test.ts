import { recheckOwnership, runAndRecord } from "@leakd/execucao";
import type * as Execution from "@leakd/execucao";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { fakeDeps, fakeDesk } from "./fake-deps.test-helper";
import { ROUND_SETTINGS, runRound } from "./run-round";
import { isSummaryDay, sendWeeklySummaries } from "./weekly-summary";

vi.mock("@leakd/execucao", async (importOriginal) => ({
  ...(await importOriginal<typeof Execution>()),
  recheckOwnership: vi.fn(),
  runAndRecord: vi.fn(),
}));

const MONDAY_MORNING_IN_BRAZIL = new Date("2026-12-07T12:00:00Z");

beforeEach(() => {
  vi.mocked(recheckOwnership).mockResolvedValue("holds");
  vi.mocked(runAndRecord).mockResolvedValue();
});

describe("runRound", () => {
  it("checks every due app, prunes the old events and logs only counts", async () => {
    const { deps, desk, events } = fakeDeps();

    const report = await runRound(deps);

    expect(report).toMatchObject({
      outcomes: { alerted: 1, analyzed: 0, failed: 0 },
      summariesSent: 0,
      eventsRemoved: 3,
      isAttentionNeeded: false,
    });
    expect(desk.listDueApps).toHaveBeenCalledWith(ROUND_SETTINGS.maximumApps);
    const round = events.at(-1);
    expect(round).toMatchObject({ level: "info", event: "monitor.round", outcome: "ok" });
    expect(JSON.stringify(round)).not.toContain("loja.com.br");
  });

  it("asks for attention when errors pile up or the database is down", async () => {
    const tooManyErrors = fakeDeps({
      desk: fakeDesk({ countErrorsSince: () => Promise.resolve({ isSuccess: true, value: 26 }) }),
    });
    const databaseDown = fakeDeps({
      desk: fakeDesk({ listDueApps: () => Promise.resolve({ isSuccess: false, reason: "x" }) }),
    });

    const careDown = fakeDeps({
      desk: fakeDesk({
        pruneEvents: () => Promise.resolve({ isSuccess: false, reason: "x" }),
        countErrorsSince: () => Promise.resolve({ isSuccess: false, reason: "x" }),
      }),
    });

    expect((await runRound(tooManyErrors.deps)).isAttentionNeeded).toBe(true);
    expect(await runRound(careDown.deps)).toMatchObject({
      isAttentionNeeded: true,
      eventsRemoved: 0,
      recentErrors: 0,
    });
    expect((await runRound(databaseDown.deps)).isAttentionNeeded).toBe(true);
  });
});

describe("runRound when an app breaks", () => {
  it("counts an app that broke in the middle as failed and goes on", async () => {
    vi.mocked(recheckOwnership).mockRejectedValue(new Error("quebrou"));
    const { deps } = fakeDeps();

    expect((await runRound(deps)).outcomes.failed).toBe(1);
  });
});

describe("weekly summary", () => {
  it("goes out on Mondays in Brazil, once per person", async () => {
    const { deps, desk, emails } = fakeDeps({ now: MONDAY_MORNING_IN_BRAZIL });

    await expect(sendWeeklySummaries(deps)).resolves.toBe(1);
    expect(emails[0]).toMatchObject({
      subject: "Resumo semanal dos seus apps",
      idempotencyKey: "weekly-summary-pessoa-1-2026-12-07",
    });
    expect(desk.markSummarySent).toHaveBeenCalledWith("pessoa-1");
  });

  it("follows the Brazilian clock", () => {
    expect(isSummaryDay(new Date("2026-12-07T02:00:00Z"))).toBe(false);
    expect(isSummaryDay(new Date("2026-12-08T02:00:00Z"))).toBe(true);
  });

  it("logs the failures without marking the summary as sent", async () => {
    const emailDown = fakeDeps({
      now: MONDAY_MORNING_IN_BRAZIL,
      sendEmail: () => Promise.resolve({ isSuccess: false, reason: "email-failed" }),
    });
    const databaseDown = fakeDeps({
      now: MONDAY_MORNING_IN_BRAZIL,
      desk: fakeDesk({
        listSummaryRecipients: () => Promise.resolve({ isSuccess: false, reason: "x" }),
      }),
    });

    await expect(sendWeeklySummaries(emailDown.deps)).resolves.toBe(0);
    await expect(sendWeeklySummaries(databaseDown.deps)).resolves.toBe(0);
    expect(emailDown.desk.markSummarySent).not.toHaveBeenCalled();
    expect(databaseDown.events[0]).toMatchObject({ event: "weekly-summary.failed" });
  });
});
