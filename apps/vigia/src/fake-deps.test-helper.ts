import type { AnalysisRecorder, DueApp, MonitorDesk, SystemEvent } from "@leakd/dados/motor";
import { UNAVAILABLE_ADVISORIES, UNAVAILABLE_BROWSER } from "@leakd/motor";
import { vi } from "vitest";
import type { Mock } from "vitest";

import type { MonitorDeps } from "./check-app";
import type { OutgoingEmail } from "./email/send-email";

export const APP: DueApp = {
  id: "app-1",
  ownerId: "pessoa-1",
  name: "Loja",
  address: "https://loja.com.br",
  ownership: { token: "lkd-x", method: "dns-txt" },
};

export const OWNER = { email: "ana@exemplo.com", displayName: "Ana", wantsNewProblemEmail: true };

const ok = <T>(value: T) => Promise.resolve({ isSuccess: true as const, value });

/** Os tipos viram propriedades (não métodos), para os testes conferirem as chamadas. */
type DeskAnswers = { [K in keyof MonitorDesk]: MonitorDesk[K] };
export type DeskMocks = { [K in keyof MonitorDesk]: Mock<MonitorDesk[K]> };
type RecorderMocks = { [K in keyof AnalysisRecorder]: Mock<AnalysisRecorder[K]> };

export function fakeDesk(change: Partial<DeskAnswers> = {}): DeskMocks {
  const answers: DeskAnswers = {
    listDueApps: () => ok([APP]),
    listWatchedCode: () => ok([{ ...APP, checkedVersion: "v1" }]),
    saveCheckedVersion: () => ok(null),
    getOwnerContact: () => ok(OWNER),
    getFindings: () => ok([{ checkId: "c", problemId: "novo", severity: "high", title: "Novo" }]),
    getPreviousFindings: () => ok([]),
    listSummaryRecipients: () =>
      ok([{ ownerId: "pessoa-1", email: OWNER.email, displayName: "Ana", apps: [] }]),
    markSummarySent: () => ok(null),
    pruneEvents: () => ok(3),
    countErrorsSince: () => ok(0),
    ...change,
  };
  return {
    listDueApps: vi.fn(answers.listDueApps),
    listWatchedCode: vi.fn(answers.listWatchedCode),
    saveCheckedVersion: vi.fn(answers.saveCheckedVersion),
    getOwnerContact: vi.fn(answers.getOwnerContact),
    getFindings: vi.fn(answers.getFindings),
    getPreviousFindings: vi.fn(answers.getPreviousFindings),
    listSummaryRecipients: vi.fn(answers.listSummaryRecipients),
    markSummarySent: vi.fn(answers.markSummarySent),
    pruneEvents: vi.fn(answers.pruneEvents),
    countErrorsSince: vi.fn(answers.countErrorsSince),
  };
}

export interface FakeDeps {
  readonly deps: MonitorDeps;
  readonly desk: DeskMocks;
  readonly recorder: RecorderMocks;
  readonly events: SystemEvent[];
  readonly emails: OutgoingEmail[];
}

type DepsChange = Partial<Omit<MonitorDeps, "desk">> & { readonly desk?: DeskMocks };

export function fakeDeps({ desk = fakeDesk(), ...change }: DepsChange = {}): FakeDeps {
  const events: SystemEvent[] = [];
  const emails: OutgoingEmail[] = [];
  const recorder: RecorderMocks = {
    start: vi.fn<AnalysisRecorder["start"]>(() => ok("analise-2")),
    finishCompleted: vi.fn<AnalysisRecorder["finishCompleted"]>(() => ok(null)),
    finishUnreachable: vi.fn<AnalysisRecorder["finishUnreachable"]>(() => ok(null)),
  };
  const deps: MonitorDeps = {
    desk,
    recorder,
    registry: { recordProof: vi.fn(), clearProof: vi.fn() },
    log: { record: (event) => Promise.resolve(void events.push(event)) },
    sendEmail: (email) => {
      emails.push(email);
      return ok(null);
    },
    createClients: () => ({
      web: { fetch: vi.fn() },
      dns: { resolve: vi.fn() },
      advisories: UNAVAILABLE_ADVISORIES,
      browser: UNAVAILABLE_BROWSER,
    }),
    siteUrl: "https://leakd.com.br",
    // Quinta-feira: sem resumo semanal.
    now: new Date("2026-12-03T12:00:00Z"),
    ...change,
  };
  return { deps, desk, recorder, events, emails };
}
