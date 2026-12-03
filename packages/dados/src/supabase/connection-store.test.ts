import { describe, expect, it } from "vitest";

import { CONNECTION_ERRORS, createConnectionStore } from "./connection-store";
import { createFakeClient } from "./fake-client.test-helper";

const ROW = {
  id: "c-1",
  platform: "github",
  account_label: "ana-souza",
  created_at: "2026-12-03T12:00:00Z",
};

describe("connection store", () => {
  it("lists the connected accounts, never asking for the stored access", async () => {
    const { client, calls } = createFakeClient({ answer: { data: [ROW], error: null } });

    const result = await createConnectionStore(client).listConnections();

    expect(result).toEqual({
      isSuccess: true,
      value: [
        {
          id: "c-1",
          platform: "github",
          accountLabel: "ana-souza",
          connectedAt: new Date("2026-12-03T12:00:00Z"),
        },
      ],
    });
    expect(calls[0]?.table).toBe("platform_connections");
    expect(calls[0]?.steps[0]).toEqual(["select", "id, platform, account_label, created_at"]);
  });

  it("leaves out a platform this version does not know", async () => {
    const { client } = createFakeClient({
      answer: { data: [{ ...ROW, platform: "gitlab" }], error: null },
    });

    await expect(createConnectionStore(client).listConnections()).resolves.toEqual({
      isSuccess: true,
      value: [],
    });
  });

  it("says when the database is unavailable", async () => {
    const { client } = createFakeClient({ answer: { data: null, error: new Error("caiu") } });

    await expect(createConnectionStore(client).listConnections()).resolves.toEqual({
      isSuccess: false,
      reason: CONNECTION_ERRORS.unavailable,
    });
  });
});
