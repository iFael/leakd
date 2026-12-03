import { createAppStore, readCurrentPerson } from "@leakd/dados";
import type { AppStore, MonitoredApp } from "@leakd/dados";
import { verifyOwnership } from "@leakd/motor";
import type * as Motor from "@leakd/motor";
import { runAndRecord } from "@leakd/execucao";
import type * as Execution from "@leakd/execucao";
import type { ConnectionDesk } from "@leakd/dados/motor";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  getAnalysisRecorder,
  getConnectionDesk,
  getEventLog,
  getOwnershipRegistry,
} from "@/shared/motor/motor-services";

import { startAnalysis } from "./run-analysis-actions";
import { START_ANALYSIS_ERRORS } from "./start-analysis-state";

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({ redirect: vi.fn() }));
vi.mock("next/server", () => ({ after: vi.fn() }));
vi.mock("@/shared/supabase/server-client", () => ({
  createSupabaseServerClient: vi.fn(() => Promise.resolve({})),
}));
vi.mock("@/shared/motor/connectors", () => ({ getConnectors: vi.fn(() => []) }));
vi.mock("@/shared/motor/motor-services", () => ({
  getConnectionDesk: vi.fn(),
  getOwnershipRegistry: vi.fn(),
  getAnalysisRecorder: vi.fn(),
  getEventLog: vi.fn(),
}));
vi.mock("@leakd/dados", () => ({ createAppStore: vi.fn(), readCurrentPerson: vi.fn() }));
vi.mock("@leakd/execucao", async (importOriginal) => ({
  ...(await importOriginal<typeof Execution>()),
  createInternetClients: vi.fn(() => ({ web: {}, dns: {} })),
  runAndRecord: vi.fn(),
}));
vi.mock("@leakd/motor", async (importOriginal) => ({
  ...(await importOriginal<typeof Motor>()),
  verifyOwnership: vi.fn(),
}));

const PROVEN_APP: MonitoredApp = {
  id: "app-1",
  name: "loja.com.br",
  address: "https://loja.com.br",
  isMonitored: false,
  createdAt: new Date("2026-12-02T12:00:00Z"),
  ownership: {
    token: `lkd-${"0".repeat(32)}`,
    method: "dns-txt",
    verifiedAt: new Date("2026-12-02T13:00:00Z"),
  },
};

const recorder = { start: vi.fn(), finishCompleted: vi.fn(), finishUnreachable: vi.fn() };
const registry = { recordProof: vi.fn(), clearProof: vi.fn() };
const eventLog = { record: vi.fn(() => Promise.resolve()) };

function givenApp(app: MonitoredApp | undefined): void {
  const getApp = vi.fn(() =>
    Promise.resolve(
      app ? { isSuccess: true as const, value: app } : { isSuccess: false as const, reason: "x" },
    ),
  );
  vi.mocked(createAppStore).mockReturnValue({ getApp } as unknown as AppStore);
}

beforeEach(() => {
  vi.clearAllMocks();
  givenApp(PROVEN_APP);
  vi.mocked(readCurrentPerson).mockResolvedValue({
    isSuccess: true,
    value: { id: "pessoa-1", email: "" },
  });
  vi.mocked(verifyOwnership).mockResolvedValue("confirmed");
  vi.mocked(getAnalysisRecorder).mockReturnValue(recorder);
  vi.mocked(getOwnershipRegistry).mockReturnValue(registry);
  vi.mocked(getEventLog).mockReturnValue(eventLog);
  recorder.start.mockResolvedValue({ isSuccess: true, value: "analise-1" });
});

describe("start analysis", () => {
  it("checks the proof again, starts the analysis for the owner and runs it after answering", async () => {
    await startAnalysis("app-1");

    expect(recorder.start).toHaveBeenCalledWith("app-1", "pessoa-1", "person");
    expect(redirect).toHaveBeenCalledWith("/analises/analise-1");
    const [job] = vi.mocked(after).mock.calls[0] ?? [];
    await (job as () => Promise<void>)();
    expect(runAndRecord).toHaveBeenCalledWith(
      expect.objectContaining({
        analysisId: "analise-1",
        address: "https://loja.com.br",
        log: eventLog,
      }),
    );
    expect(eventLog.record).toHaveBeenCalledWith(
      expect.objectContaining({ event: "analysis.started" }),
    );
  });
});

describe("start analysis from the inside", () => {
  it("reads the app from the inside when the connected platforms can be read", async () => {
    vi.mocked(getConnectionDesk).mockReturnValue({} as ConnectionDesk);

    await startAnalysis("app-1");
    const [job] = vi.mocked(after).mock.calls[0] ?? [];
    await (job as () => Promise<void>)();

    expect(vi.mocked(runAndRecord).mock.calls[0]?.[0].readInside).toBeTypeOf("function");
  });

  it("refuses an app that is not the person's or has no proof", async () => {
    givenApp(undefined);
    expect(await startAnalysis("app-x")).toEqual({
      errorMessage: START_ANALYSIS_ERRORS.appNotFound,
    });

    givenApp({
      ...PROVEN_APP,
      ownership: { ...PROVEN_APP.ownership, method: null, verifiedAt: null },
    });
    expect(await startAnalysis("app-1")).toEqual({ errorMessage: START_ANALYSIS_ERRORS.notProven });
    expect(recorder.start).not.toHaveBeenCalled();
  });

  it("drops the proof when the code left the site", async () => {
    vi.mocked(verifyOwnership).mockResolvedValue("code-not-found");

    expect(await startAnalysis("app-1")).toEqual({ errorMessage: START_ANALYSIS_ERRORS.proofGone });
    expect(registry.clearProof).toHaveBeenCalledWith("app-1");
    expect(recorder.start).not.toHaveBeenCalled();
  });
});

describe("start analysis when something is in the way", () => {
  it("does not start when the proof cannot be checked now", async () => {
    vi.mocked(verifyOwnership).mockResolvedValue("domain-unreachable");

    expect(await startAnalysis("app-1")).toEqual({
      errorMessage: START_ANALYSIS_ERRORS.unavailable,
    });
    expect(registry.clearProof).not.toHaveBeenCalled();
  });

  it.each([
    ["Já existe uma análise deste app em andamento.", START_ANALYSIS_ERRORS.alreadyRunning],
    ["Este app ainda não tem a prova de dono.", START_ANALYSIS_ERRORS.notProven],
    ["Este app já foi verificado muitas vezes na última hora.", START_ANALYSIS_ERRORS.tooMany],
    ["Não foi possível falar com o banco agora.", START_ANALYSIS_ERRORS.unavailable],
  ])("explains why it could not start: %s", async (reason, message) => {
    recorder.start.mockResolvedValue({ isSuccess: false, reason });

    expect(await startAnalysis("app-1")).toEqual({ errorMessage: message });
    expect(after).not.toHaveBeenCalled();
    expect(eventLog.record).toHaveBeenCalledWith(
      expect.objectContaining({ event: "analysis.start-refused" }),
    );
  });

  it("does not start without the engine's database access", async () => {
    vi.mocked(getAnalysisRecorder).mockReturnValue(undefined);

    expect(await startAnalysis("app-1")).toEqual({
      errorMessage: START_ANALYSIS_ERRORS.unavailable,
    });
  });
});
