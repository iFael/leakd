import { createAppStore } from "@leakd/dados";
import type { AppStore, MonitoredApp, OwnershipRegistry } from "@leakd/dados";
import { verifyOwnership } from "@leakd/motor";
import type * as Motor from "@leakd/motor";
import { redirect } from "next/navigation";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { getOwnershipRegistry } from "@/shared/motor/motor-services";

import { CONFIRMED_STATE, OWNERSHIP_CHECK_ERRORS } from "./ownership-check-state";
import { checkOwnership, startOwnershipProof } from "./prove-ownership-actions";
import { START_PROOF_ERRORS } from "./start-proof-state";

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({ redirect: vi.fn() }));
vi.mock("@/shared/supabase/server-client", () => ({
  createSupabaseServerClient: vi.fn(() => Promise.resolve({})),
}));
vi.mock("@leakd/execucao", () => ({
  createInternetClients: vi.fn(() => ({ web: {}, dns: {} })),
}));
vi.mock("@/shared/motor/motor-services", () => ({
  getOwnershipRegistry: vi.fn(),
}));
vi.mock("@leakd/dados", () => ({ createAppStore: vi.fn() }));
vi.mock("@leakd/motor", async (importOriginal) => ({
  ...(await importOriginal<typeof Motor>()),
  verifyOwnership: vi.fn(),
}));

const TOKEN = `lkd-${"0".repeat(32)}`;
const APP: MonitoredApp = {
  id: "app-1",
  name: "loja.com.br",
  address: "https://loja.com.br",
  isMonitored: false,
  createdAt: new Date("2026-12-02T12:00:00Z"),
  ownership: { token: TOKEN, method: null, verifiedAt: null },
};

const found = { isSuccess: true, value: APP } as const;
const failed = { isSuccess: false, reason: "falhou" } as const;

function useAppStore(store: Partial<AppStore>): AppStore {
  const full = store as AppStore;
  vi.mocked(createAppStore).mockReturnValue(full);
  return full;
}

function useRegistry(registry: OwnershipRegistry | undefined): void {
  vi.mocked(getOwnershipRegistry).mockReturnValue(registry);
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("startOwnershipProof", () => {
  it("refuses an address that is not a site", async () => {
    await expect(startOwnershipProof("loja")).resolves.toEqual({
      errorMessage: START_PROOF_ERRORS.invalidAddress,
    });
    expect(createAppStore).not.toHaveBeenCalled();
  });

  it("opens the app that is already in the account", async () => {
    const addApp = vi.fn();
    useAppStore({ listApps: () => Promise.resolve({ isSuccess: true, value: [APP] }), addApp });
    await startOwnershipProof("loja.com.br/produtos");
    expect(addApp).not.toHaveBeenCalled();
    expect(redirect).toHaveBeenCalledWith("/provar?app=app-1");
  });

  it("adds a new app named after its address", async () => {
    const addApp = vi.fn(() => Promise.resolve(found));
    useAppStore({ listApps: () => Promise.resolve({ isSuccess: true, value: [] }), addApp });
    await startOwnershipProof("https://loja.com.br");
    expect(addApp).toHaveBeenCalledWith({ name: "loja.com.br", address: "https://loja.com.br" });
    expect(redirect).toHaveBeenCalledWith("/provar?app=app-1");
  });

  it("finds the app added by a second click at the same time", async () => {
    const listApps = vi
      .fn()
      .mockResolvedValueOnce({ isSuccess: true, value: [] })
      .mockResolvedValueOnce({ isSuccess: true, value: [APP] });
    useAppStore({ listApps, addApp: () => Promise.resolve(failed) });
    await startOwnershipProof("loja.com.br");
    expect(redirect).toHaveBeenCalledWith("/provar?app=app-1");
  });

  it("explains when the app cannot be saved", async () => {
    useAppStore({ listApps: () => Promise.resolve(failed) });
    await expect(startOwnershipProof("loja.com.br")).resolves.toEqual({
      errorMessage: START_PROOF_ERRORS.unavailable,
    });
    expect(redirect).not.toHaveBeenCalled();
  });
});

describe("checkOwnership", () => {
  it("checks with the code and address from the database and records the proof", async () => {
    useAppStore({ getApp: () => Promise.resolve(found) });
    vi.mocked(verifyOwnership).mockResolvedValue("confirmed");
    const recordProof = vi.fn(() => Promise.resolve({ isSuccess: true, value: null } as const));
    useRegistry({ recordProof, clearProof: vi.fn() });

    await expect(checkOwnership("app-1", "dns-txt")).resolves.toEqual(CONFIRMED_STATE);
    expect(verifyOwnership).toHaveBeenCalledWith(
      expect.objectContaining({ address: APP.address, token: TOKEN, method: "dns-txt" }),
    );
    expect(recordProof).toHaveBeenCalledWith("app-1", "dns-txt");
  });

  it("does not record anything when the code is missing", async () => {
    useAppStore({ getApp: () => Promise.resolve(found) });
    vi.mocked(verifyOwnership).mockResolvedValue("code-not-found");
    const recordProof = vi.fn();
    useRegistry({ recordProof, clearProof: vi.fn() });

    const state = await checkOwnership("app-1", "meta-tag");
    expect(state.status).toBe("failed");
    expect(recordProof).not.toHaveBeenCalled();
  });
});

describe("checkOwnership refusals", () => {
  it("refuses an unknown method or an app of someone else", async () => {
    await expect(checkOwnership("app-1", "hosting")).resolves.toEqual({
      status: "failed",
      message: OWNERSHIP_CHECK_ERRORS.appNotFound,
    });
    useAppStore({ getApp: () => Promise.resolve(failed) });
    await expect(checkOwnership("app-2", "meta-tag")).resolves.toEqual({
      status: "failed",
      message: OWNERSHIP_CHECK_ERRORS.appNotFound,
    });
    expect(verifyOwnership).not.toHaveBeenCalled();
  });

  it("says when the proof was found but could not be saved", async () => {
    useAppStore({ getApp: () => Promise.resolve(found) });
    vi.mocked(verifyOwnership).mockResolvedValue("confirmed");
    useRegistry(undefined);
    await expect(checkOwnership("app-1", "meta-tag")).resolves.toEqual({
      status: "failed",
      message: OWNERSHIP_CHECK_ERRORS.notSaved,
    });
  });
});
