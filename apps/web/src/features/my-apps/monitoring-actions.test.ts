import { createAppStore } from "@leakd/dados";
import type { AppStore } from "@leakd/dados";
import { describe, expect, it, vi } from "vitest";

import { setAppMonitoring } from "./monitoring-actions";

vi.mock("@/shared/supabase/server-client", () => ({
  createSupabaseServerClient: vi.fn(() => Promise.resolve({})),
}));
vi.mock("@leakd/dados", () => ({ createAppStore: vi.fn() }));

function givenApp(verifiedAt: Date | null): ReturnType<typeof vi.fn> {
  const setMonitoring = vi.fn(() => Promise.resolve({ isSuccess: true, value: {} }));
  const getApp = vi.fn(() =>
    Promise.resolve({ isSuccess: true, value: { ownership: { verifiedAt } } }),
  );
  vi.mocked(createAppStore).mockReturnValue({ getApp, setMonitoring } as unknown as AppStore);
  return setMonitoring;
}

describe("setAppMonitoring", () => {
  it("turns on the monitoring of a proven app", async () => {
    const setMonitoring = givenApp(new Date());

    await expect(setAppMonitoring("app-1", true)).resolves.toBe(true);
    expect(setMonitoring).toHaveBeenCalledWith("app-1", true);
  });

  it("never monitors an app without the proof", async () => {
    const setMonitoring = givenApp(null);

    await expect(setAppMonitoring("app-1", true)).resolves.toBe(false);
    expect(setMonitoring).not.toHaveBeenCalled();
  });

  it("always lets the person turn it off", async () => {
    const setMonitoring = givenApp(null);

    await expect(setAppMonitoring("app-1", false)).resolves.toBe(true);
    expect(setMonitoring).toHaveBeenCalledWith("app-1", false);
  });

  it("refuses values that did not come from the screen", async () => {
    const setMonitoring = givenApp(new Date());

    await expect(setAppMonitoring("app-1", "sim" as unknown as boolean)).resolves.toBe(false);
    expect(setMonitoring).not.toHaveBeenCalled();
  });
});
