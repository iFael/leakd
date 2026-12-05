import { createAnalysisStore, createAppStore } from "@leakd/dados";
import type { AnalysisStore, AppStore, MonitoredApp } from "@leakd/dados";
import { describe, expect, it, vi } from "vitest";

import { loadMyApps } from "./load-my-apps";

vi.mock("server-only", () => ({}));
vi.mock("@/shared/supabase/server-client", () => ({
  createSupabaseServerClient: vi.fn(() => Promise.resolve({})),
}));
vi.mock("@leakd/dados", () => ({
  createAppStore: vi.fn(),
  createAnalysisStore: vi.fn(),
  STALE_ANALYSIS_MINUTES: 10,
}));

const NOW = new Date("2026-12-01T12:00:00Z");
const APP: MonitoredApp = {
  id: "app-1",
  name: "Loja da Ana",
  address: "https://loja-da-ana.com.br",
  isMonitored: false,
  createdAt: NOW,
  ownership: { token: `lkd-${"0".repeat(32)}`, method: null, verifiedAt: null },
};

function useStores(apps: AppStore["listApps"], latest: AnalysisStore["getLatestAnalysis"]): void {
  vi.mocked(createAppStore).mockReturnValue({
    listApps: apps,
    listSourceKinds: () =>
      Promise.resolve({ isSuccess: true, value: [{ appId: APP.id, kind: "code" }] }),
  } as unknown as AppStore);
  vi.mocked(createAnalysisStore).mockReturnValue({
    getLatestAnalysis: latest,
  } as unknown as AnalysisStore);
}

describe("loadMyApps", () => {
  it("joins each app with its latest analysis", async () => {
    useStores(
      () => Promise.resolve({ isSuccess: true, value: [APP] }),
      () => Promise.resolve({ isSuccess: true, value: null }),
    );

    const result = await loadMyApps(NOW);

    expect(result.isSuccess && result.value[0]?.sourceKinds).toEqual(["code"]);
    expect(result.isSuccess && result.value.map((app) => app.lastCheck)).toEqual([
      "nunca verificado",
    ]);
  });

  it("fails when the apps or the analyses cannot be read", async () => {
    useStores(
      () => Promise.resolve({ isSuccess: false, reason: "fora do ar" }),
      () => Promise.resolve({ isSuccess: true, value: null }),
    );
    expect(await loadMyApps(NOW)).toEqual({ isSuccess: false, reason: "fora do ar" });

    useStores(
      () => Promise.resolve({ isSuccess: true, value: [APP] }),
      () => Promise.resolve({ isSuccess: false, reason: "sem análises" }),
    );
    expect(await loadMyApps(NOW)).toEqual({ isSuccess: false, reason: "sem análises" });
  });
});
