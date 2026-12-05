import { describe, expect, it } from "vitest";

import { APP_ERRORS, createAppStore } from "./app-store";
import { createFakeClient } from "./fake-client.test-helper";

const APP_ROW = {
  id: "app-1",
  owner_id: "pessoa-1",
  name: "Loja da Ana",
  address: "https://loja-da-ana.com.br",
  is_monitored: false,
  created_at: "2026-12-01T12:00:00Z",
  ownership_token: `lkd-${"0".repeat(32)}`,
  ownership_method: null,
  ownership_verified_at: null,
};

const APP = {
  id: "app-1",
  name: "Loja da Ana",
  address: "https://loja-da-ana.com.br",
  isMonitored: false,
  createdAt: new Date("2026-12-01T12:00:00Z"),
  ownership: { token: `lkd-${"0".repeat(32)}`, method: null, verifiedAt: null },
};

describe("createAppStore: listing and adding", () => {
  it("lists the apps from the newest to the oldest", async () => {
    const { client, calls } = createFakeClient({ answer: { data: [APP_ROW], error: null } });

    expect(await createAppStore(client).listApps()).toEqual({ isSuccess: true, value: [APP] });
    expect(calls[0]?.steps).toContainEqual(["order", "created_at", { ascending: false }]);
  });

  it("tells when the list cannot be read", async () => {
    const { client } = createFakeClient({ answer: { data: null, error: new Error() } });

    expect(await createAppStore(client).listApps()).toEqual({
      isSuccess: false,
      reason: APP_ERRORS.unavailable,
    });
  });

  it("adds an app with only its name and address", async () => {
    const { client, calls } = createFakeClient({ answer: { data: APP_ROW, error: null } });

    const result = await createAppStore(client).addApp({
      name: "Loja da Ana",
      address: "https://loja-da-ana.com.br",
    });

    expect(result).toEqual({ isSuccess: true, value: APP });
    expect(calls[0]?.steps).toContainEqual([
      "insert",
      { name: "Loja da Ana", address: "https://loja-da-ana.com.br" },
    ]);
  });
});

describe("createAppStore: sources", () => {
  it("only reads public metadata of linked sources", async () => {
    const { client, calls } = createFakeClient({
      answer: { data: [{ app_id: "app-1", kind: "code" }], error: null },
    });
    expect(await createAppStore(client).listSourceKinds()).toEqual({
      isSuccess: true,
      value: [{ appId: "app-1", kind: "code" }],
    });
    expect(calls[0]?.table).toBe("app_sources");
    expect(calls[0]?.steps[0]).toEqual(["select", "app_id, kind"]);
  });
  it("reports an unavailable database", async () => {
    const { client } = createFakeClient({ answer: { data: null, error: new Error() } });
    expect(await createAppStore(client).listSourceKinds()).toEqual({
      isSuccess: false,
      reason: APP_ERRORS.unavailable,
    });
  });
});

describe("createAppStore: changing and removing", () => {
  it("turns the monitoring on for one app", async () => {
    const { client, calls } = createFakeClient({
      answer: { data: { ...APP_ROW, is_monitored: true }, error: null },
    });

    const result = await createAppStore(client).setMonitoring("app-1", true);

    expect(result.isSuccess && result.value.isMonitored).toBe(true);
    expect(calls[0]?.steps).toContainEqual(["eq", "id", "app-1"]);
  });

  it("tells when the app is not the person's or the database fails", async () => {
    const missing = createFakeClient();
    const broken = createFakeClient({ answer: { data: null, error: new Error() } });

    expect(await createAppStore(missing.client).setMonitoring("app-2", true)).toEqual({
      isSuccess: false,
      reason: APP_ERRORS.notFound,
    });
    expect(await createAppStore(broken.client).setMonitoring("app-2", true)).toEqual({
      isSuccess: false,
      reason: APP_ERRORS.unavailable,
    });
  });

  it("removes an app", async () => {
    const { client, calls } = createFakeClient();
    const broken = createFakeClient({ answer: { data: null, error: new Error() } });

    expect(await createAppStore(client).removeApp("app-1")).toEqual({
      isSuccess: true,
      value: null,
    });
    expect(calls[0]?.steps).toEqual([["delete"], ["eq", "id", "app-1"]]);
    expect((await createAppStore(broken.client).removeApp("app-1")).isSuccess).toBe(false);
  });
});

describe("createAppStore: reading one app", () => {
  it("reads one app of the person by its id", async () => {
    const { client, calls } = createFakeClient({ answer: { data: APP_ROW, error: null } });

    expect(await createAppStore(client).getApp("app-1")).toEqual({ isSuccess: true, value: APP });
    expect(calls[0]?.steps).toContainEqual(["eq", "id", "app-1"]);
  });

  it("says not found for an app the person cannot see", async () => {
    const { client } = createFakeClient({ answer: { data: null, error: null } });

    expect(await createAppStore(client).getApp("app-2")).toEqual({
      isSuccess: false,
      reason: APP_ERRORS.notFound,
    });
  });
});
