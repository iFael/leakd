import { UNAVAILABLE_ADVISORIES, UNAVAILABLE_BROWSER } from "@leakd/motor";
import type { AnalysisRecorder, CompletedAnalysis, SystemEvent } from "@leakd/dados/motor";
import type { DnsClient, WebClient } from "@leakd/motor";
import { describe, expect, it, vi } from "vitest";

import { runAndRecord, UNEXPECTED_FAILURE } from "./run-and-record";

const PAGE = "https://loja.com.br/";

function fakeRecorder(options: { refusesResult?: boolean } = {}) {
  const completed: CompletedAnalysis[] = [];
  const unreachable: string[] = [];
  const recorder: AnalysisRecorder = {
    start: vi.fn(),
    finishCompleted: (_id, result) => {
      completed.push(result);
      return Promise.resolve(
        options.refusesResult === true
          ? { isSuccess: false, reason: "recusado" }
          : { isSuccess: true, value: null },
      );
    },
    finishUnreachable: (_id, reason) => {
      unreachable.push(reason);
      return Promise.resolve({ isSuccess: true, value: null });
    },
  };
  return { recorder, completed, unreachable };
}

const silentDns: DnsClient = {
  resolve: () => Promise.resolve({ isSuccess: false, reason: "name-not-found" }),
};

function clientsWith(web: WebClient) {
  return { web, dns: silentDns, advisories: UNAVAILABLE_ADVISORIES, browser: UNAVAILABLE_BROWSER };
}

function webAnswering(status: number, body: string): WebClient {
  return {
    fetch: ({ url }) =>
      Promise.resolve({
        isSuccess: true,
        value: {
          url,
          status,
          headers: { "content-type": "text/html" },
          cookies: [],
          body,
          redirects: [],
        },
      }),
  };
}

describe("run and record", () => {
  it("runs every check on the app and saves the score, problems and what each check concluded", async () => {
    const { recorder, completed } = fakeRecorder();

    await runAndRecord({
      analysisId: "a-1",
      address: PAGE,
      recorder,
      clients: clientsWith(webAnswering(200, "<html><body>Loja</body></html>")),
    });

    const [result] = completed;
    expect(result?.reports.length).toBeGreaterThan(10);
    expect(result?.findings).toContainEqual(
      expect.objectContaining({ problemId: "no-privacy-policy" }),
    );
    expect(typeof result?.score).toBe("number");
  });
});

describe("run and record from the inside", () => {
  it("reads the app from the inside within the time of the analysis", async () => {
    const { recorder, completed } = fakeRecorder();
    const signals: AbortSignal[] = [];

    await runAndRecord({
      analysisId: "a-1",
      address: PAGE,
      recorder,
      clients: clientsWith(webAnswering(200, "<html><body>Loja</body></html>")),
      readInside: (signal) => {
        signals.push(signal);
        return Promise.resolve({ unreadable: ["code"] });
      },
    });

    expect(signals).toHaveLength(1);
    expect(completed).toHaveLength(1);
  });
});

describe("run and record when the app does not open", () => {
  it("saves why the app did not open", async () => {
    const { recorder, unreachable } = fakeRecorder();

    await runAndRecord({
      analysisId: "a-1",
      address: PAGE,
      recorder,
      clients: clientsWith(webAnswering(401, "Log in")),
    });

    expect(unreachable).toEqual(["access-blocked"]);
  });
});

describe("run and record when something goes wrong", () => {
  it("never leaves the analysis stuck when something unexpected happens", async () => {
    const { recorder, unreachable } = fakeRecorder();
    const broken = { fetch: () => Promise.reject(new Error("quebrou")) } as unknown as WebClient;

    await runAndRecord({
      analysisId: "a-1",
      address: PAGE,
      recorder,
      clients: clientsWith(broken),
    });

    expect(unreachable).toEqual([UNEXPECTED_FAILURE]);
  });

  it("closes the analysis when the database refuses the result", async () => {
    const { recorder, completed, unreachable } = fakeRecorder({ refusesResult: true });

    await runAndRecord({
      analysisId: "a-1",
      address: PAGE,
      recorder,
      clients: clientsWith(webAnswering(200, "<html></html>")),
    });

    expect(completed).toHaveLength(1);
    expect(unreachable).toEqual([UNEXPECTED_FAILURE]);
  });

  it("keeps only safe reason words from the engine", async () => {
    const { recorder, unreachable } = fakeRecorder();
    const failing = {
      fetch: () => Promise.resolve({ isSuccess: false, reason: "Motivo Estranho; drop" }),
    } as unknown as WebClient;

    await runAndRecord({
      analysisId: "a-1",
      address: PAGE,
      recorder,
      clients: clientsWith(failing),
    });

    expect(unreachable).toEqual([UNEXPECTED_FAILURE]);
  });
});

describe("run and record keeps a log", () => {
  it("logs how the analysis ended, without the address", async () => {
    const { recorder } = fakeRecorder();
    const events: SystemEvent[] = [];
    const log = { record: (event: SystemEvent) => Promise.resolve(void events.push(event)) };

    await runAndRecord({
      analysisId: "a-1",
      address: PAGE,
      recorder,
      log,
      clients: clientsWith(webAnswering(200, "<html></html>")),
    });

    expect(events).toEqual([
      expect.objectContaining({
        level: "info",
        event: "analysis.finished",
        outcome: "completed",
        details: expect.objectContaining({ analysisId: "a-1" }) as unknown,
      }),
    ]);
    expect(JSON.stringify(events)).not.toContain("loja.com.br");
  });

  it("logs an error when even closing the analysis fails", async () => {
    const { recorder } = fakeRecorder();
    const events: SystemEvent[] = [];
    const log = { record: (event: SystemEvent) => Promise.resolve(void events.push(event)) };
    const broken = { fetch: () => Promise.reject(new Error("quebrou")) } as unknown as WebClient;
    recorder.finishUnreachable = () => Promise.resolve({ isSuccess: false, reason: "caiu" });

    await runAndRecord({
      analysisId: "a-1",
      address: PAGE,
      recorder,
      log,
      clients: clientsWith(broken),
    });

    expect(events[0]).toMatchObject({ level: "error", event: "analysis.save-failed" });
  });
});
