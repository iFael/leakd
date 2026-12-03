import { recheckOwnership, runAndRecord } from "@leakd/execucao";
import type * as Execution from "@leakd/execucao";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { checkApp, PROOF_GONE } from "./check-app";
import { APP, fakeDeps, fakeDesk, OWNER } from "./fake-deps.test-helper";

vi.mock("@leakd/execucao", async (importOriginal) => ({
  ...(await importOriginal<typeof Execution>()),
  recheckOwnership: vi.fn(),
  runAndRecord: vi.fn(),
}));

beforeEach(() => {
  vi.mocked(recheckOwnership).mockResolvedValue("holds");
  vi.mocked(runAndRecord).mockResolvedValue();
});

describe("checkApp", () => {
  it("analyzes again and e-mails the owner about the new problem", async () => {
    const { deps, emails, recorder } = fakeDeps();

    await expect(checkApp(APP, deps)).resolves.toBe("alerted");
    expect(recorder.start).toHaveBeenCalledWith("app-1", "pessoa-1", "monitor");
    expect(runAndRecord).toHaveBeenCalledWith(
      expect.objectContaining({ analysisId: "analise-2", address: APP.address }),
    );
    expect(emails).toEqual([
      expect.objectContaining({
        to: OWNER.email,
        subject: "1 problema novo em Loja",
        idempotencyKey: "new-problems-analise-2",
      }),
    ]);
    expect(emails[0]?.html).toContain("https://leakd.com.br/analises/analise-2");
  });

  it("stays quiet when nothing is new, or when the owner turned the e-mail off", async () => {
    const same = [{ checkId: "c", problemId: "novo", severity: "high", title: "Novo" }];
    const nothingNew = fakeDeps({
      desk: fakeDesk({
        getPreviousFindings: () => Promise.resolve({ isSuccess: true, value: same }),
      }),
    });
    const optedOut = fakeDeps({
      desk: fakeDesk({
        getOwnerContact: () =>
          Promise.resolve({ isSuccess: true, value: { ...OWNER, wantsNewProblemEmail: false } }),
      }),
    });

    await expect(checkApp(APP, nothingNew.deps)).resolves.toBe("analyzed");
    await expect(checkApp(APP, optedOut.deps)).resolves.toBe("analyzed");
    expect([...nothingNew.emails, ...optedOut.emails]).toEqual([]);
  });
});

describe("checkApp with missing pieces", () => {
  it("gives the analysis its time limit and still works without the owner's contact", async () => {
    const { deps, emails } = fakeDeps({
      analysisTimeLimitInMs: 1000,
      desk: fakeDesk({ getOwnerContact: () => Promise.resolve({ isSuccess: false, reason: "x" }) }),
    });

    await expect(checkApp(APP, deps)).resolves.toBe("analyzed");
    expect(runAndRecord).toHaveBeenCalledWith(expect.objectContaining({ timeLimitInMs: 1000 }));
    expect(emails).toEqual([]);
  });

  it("reads the app from inside only when the platforms are configured", async () => {
    const outside = fakeDeps();
    const inside = fakeDeps({ inside: { connectors: [], desk: {} as never } });

    await checkApp(APP, outside.deps);
    await checkApp(APP, inside.deps);

    const [first, second] = vi.mocked(runAndRecord).mock.calls;
    expect(first?.[0].readInside).toBeUndefined();
    expect(second?.[0].readInside).toBeTypeOf("function");
  });

  it("does not compare without the previous analysis", async () => {
    const { deps, emails } = fakeDeps({
      desk: fakeDesk({
        getPreviousFindings: () => Promise.resolve({ isSuccess: false, reason: "x" }),
      }),
    });

    await expect(checkApp(APP, deps)).resolves.toBe("analyzed");
    expect(emails).toEqual([]);
  });

  it("does not compare an analysis that could not open the app", async () => {
    const { deps, emails } = fakeDeps({
      desk: fakeDesk({ getFindings: () => Promise.resolve({ isSuccess: true, value: null }) }),
    });

    await expect(checkApp(APP, deps)).resolves.toBe("analyzed");
    expect(emails).toEqual([]);
  });
});

describe("checkApp when the proof is in doubt", () => {
  it("records the turn and warns the owner when the proof is gone", async () => {
    vi.mocked(recheckOwnership).mockResolvedValue("proof-gone");
    const { deps, emails, recorder } = fakeDeps();

    await expect(checkApp(APP, deps)).resolves.toBe("proof-gone");
    expect(recorder.finishUnreachable).toHaveBeenCalledWith("analise-2", PROOF_GONE);
    expect(runAndRecord).not.toHaveBeenCalled();
    expect(emails[0]?.subject).toBe("A vigilância de Loja parou");
    expect(emails[0]?.html).toContain("https://leakd.com.br/provar?app=app-1");
  });

  it("does not e-mail about the proof when the owner turned the e-mail off", async () => {
    vi.mocked(recheckOwnership).mockResolvedValue("proof-gone");
    const { deps, emails, recorder } = fakeDeps({
      desk: fakeDesk({
        getOwnerContact: () =>
          Promise.resolve({ isSuccess: true, value: { ...OWNER, wantsNewProblemEmail: false } }),
      }),
    });
    recorder.start.mockResolvedValue({ isSuccess: false, reason: "sem prova" });

    await expect(checkApp(APP, deps)).resolves.toBe("proof-gone");
    expect(recorder.finishUnreachable).not.toHaveBeenCalled();
    expect(emails).toEqual([]);
  });

  it("logs a proof e-mail that could not be sent", async () => {
    vi.mocked(recheckOwnership).mockResolvedValue("proof-gone");
    const { deps, events } = fakeDeps({
      sendEmail: () => Promise.resolve({ isSuccess: false, reason: "email-failed" }),
    });

    await checkApp(APP, deps);

    expect(events.at(-1)).toMatchObject({ event: "alert-email.failed", outcome: "proof-gone" });
  });
});

describe("checkApp when it cannot go on", () => {
  it("does not analyze when the proof could not be checked", async () => {
    vi.mocked(recheckOwnership).mockResolvedValue("unavailable");
    const { deps, events, recorder } = fakeDeps();

    await expect(checkApp(APP, deps)).resolves.toBe("skipped");
    expect(recorder.finishUnreachable).toHaveBeenCalledWith("analise-2", "unreachable");
    expect(events[0]).toMatchObject({ event: "monitor.skipped", outcome: "unavailable" });
  });

  it("fails when the analysis cannot start", async () => {
    const { deps, events, recorder } = fakeDeps();
    recorder.start.mockResolvedValue({ isSuccess: false, reason: "x" });

    await expect(checkApp(APP, deps)).resolves.toBe("failed");
    expect(events[0]).toMatchObject({ level: "error", event: "monitor.start-failed" });
  });

  it("logs an e-mail that could not be sent", async () => {
    const { deps, events } = fakeDeps({
      sendEmail: () => Promise.resolve({ isSuccess: false, reason: "email-failed" }),
    });

    await expect(checkApp(APP, deps)).resolves.toBe("failed");
    expect(events.at(-1)).toMatchObject({ level: "error", event: "alert-email.failed" });
  });
});
