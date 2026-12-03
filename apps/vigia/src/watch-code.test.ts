import { readCodeVersion } from "@leakd/execucao";
import type * as Execution from "@leakd/execucao";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { checkApp } from "./check-app";
import type * as CheckApp from "./check-app";
import { APP, fakeDeps, fakeDesk } from "./fake-deps.test-helper";
import { watchCode } from "./watch-code";

vi.mock("@leakd/execucao", async (importOriginal) => ({
  ...(await importOriginal<typeof Execution>()),
  readCodeVersion: vi.fn(),
}));

vi.mock("./check-app", async (importOriginal) => ({
  ...(await importOriginal<typeof CheckApp>()),
  checkApp: vi.fn(),
}));

const INSIDE = { connectors: [], desk: {} as never };

function watching(checkedVersion: string | null) {
  const { deps, desk, events } = fakeDeps({
    desk: fakeDesk({
      listWatchedCode: () =>
        Promise.resolve({ isSuccess: true, value: [{ ...APP, checkedVersion }] }),
    }),
  });
  return { deps: { ...deps, inside: INSIDE }, desk, events };
}

beforeEach(() => {
  vi.mocked(readCodeVersion).mockResolvedValue("v2");
  vi.mocked(checkApp).mockResolvedValue("alerted");
});

describe("watchCode", () => {
  it("analyzes again when the code changed, and keeps the new version", async () => {
    const { deps, desk, events } = watching("v1");

    const report = await watchCode(deps);

    expect(report.outcomes.alerted).toBe(1);
    expect(checkApp).toHaveBeenCalledWith(expect.objectContaining({ id: "app-1" }), deps);
    expect(desk.saveCheckedVersion).toHaveBeenCalledWith("app-1", "v2");
    expect(events.at(-1)).toMatchObject({ event: "monitor.code-watch", outcome: "ok" });
  });

  it("does nothing when the code is the same", async () => {
    const { deps, desk } = watching("v2");

    await expect(watchCode(deps)).resolves.toMatchObject({ outcomes: { unchanged: 1 } });
    expect(checkApp).not.toHaveBeenCalled();
    expect(desk.saveCheckedVersion).not.toHaveBeenCalled();
  });

  it("only keeps the version on the first look, with nothing to compare", async () => {
    const { deps, desk } = watching(null);

    await expect(watchCode(deps)).resolves.toMatchObject({ outcomes: { "first-look": 1 } });
    expect(checkApp).not.toHaveBeenCalled();
    expect(desk.saveCheckedVersion).toHaveBeenCalledWith("app-1", "v2");
  });
});

describe("watchCode when something goes wrong", () => {
  it("tries again next round when the analysis could not start", async () => {
    vi.mocked(checkApp).mockResolvedValue("failed");
    const { deps, desk } = watching("v1");

    await expect(watchCode(deps)).resolves.toMatchObject({ outcomes: { failed: 1 } });
    expect(desk.saveCheckedVersion).not.toHaveBeenCalled();
  });

  it("counts the apps whose platform did not answer", async () => {
    vi.mocked(readCodeVersion).mockResolvedValue(undefined);
    const { deps } = watching("v1");

    await expect(watchCode(deps)).resolves.toMatchObject({ outcomes: { unreadable: 1 } });
    expect(checkApp).not.toHaveBeenCalled();
  });

  it("asks for attention when the database is down", async () => {
    const { deps, events } = fakeDeps({
      desk: fakeDesk({
        listWatchedCode: () => Promise.resolve({ isSuccess: false, reason: "caiu" }),
      }),
    });

    await expect(watchCode({ ...deps, inside: INSIDE })).resolves.toMatchObject({
      isAttentionNeeded: true,
    });
    expect(events.at(-1)).toMatchObject({ level: "error", outcome: "needs-attention" });
  });
});
