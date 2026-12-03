import type { Connector } from "@leakd/conectores";
import type { ConnectionDesk, StoredConnection } from "@leakd/dados/motor";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { getConnectors } from "@/shared/motor/connectors";

import { revokeAllConnections, revokeConnection } from "./revoke-connection";

vi.mock("server-only", () => ({}));
vi.mock("@/shared/motor/connectors", () => ({ getConnectors: vi.fn() }));
vi.mock("@/shared/motor/motor-services", () => ({ getConnectionDesk: vi.fn() }));

const CONNECTION: StoredConnection = {
  id: "conexao-1",
  ownerId: "pessoa-1",
  platform: "github",
  externalAccountId: "42",
  accountLabel: "ana",
  access: null,
};

function givenPlatformAnswers(disconnect: Connector["disconnect"]): Connector["disconnect"] {
  const spy = vi.fn(disconnect);
  vi.mocked(getConnectors).mockReturnValue([
    { id: "github", disconnect: spy } as unknown as Connector,
  ]);
  return spy;
}

const removeConnection = vi.fn();
const listConnections = vi.fn();

function createDesk(isRemoved = true): ConnectionDesk {
  removeConnection.mockResolvedValue(
    isRemoved ? { isSuccess: true, value: undefined } : { isSuccess: false, reason: "x" },
  );
  listConnections.mockResolvedValue({ isSuccess: true, value: [CONNECTION] });
  return { removeConnection, listConnections } as unknown as ConnectionDesk;
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(getConnectors).mockReturnValue([]);
});

describe("revokeConnection", () => {
  it("takes the access back on the platform and removes the connection", async () => {
    const disconnect = givenPlatformAnswers(() =>
      Promise.resolve({ isSuccess: true, value: null }),
    );
    const desk = createDesk();

    await expect(revokeConnection(CONNECTION, desk)).resolves.toBe("revoked");
    expect(disconnect).toHaveBeenCalledWith(CONNECTION, expect.any(AbortSignal));
    expect(removeConnection).toHaveBeenCalledWith("pessoa-1", "conexao-1");
  });

  it("counts an access the person already took back as revoked", async () => {
    givenPlatformAnswers(() => Promise.resolve({ isSuccess: false, reason: "access-revoked" }));

    await expect(revokeConnection(CONNECTION, createDesk())).resolves.toBe("revoked");
  });

  it("removes the connection even when the platform does not confirm", async () => {
    givenPlatformAnswers(() => Promise.reject(new Error("caiu")));
    const desk = createDesk();

    await expect(revokeConnection(CONNECTION, desk)).resolves.toBe("removed-only");
    expect(removeConnection).toHaveBeenCalled();
  });

  it("removes the connection when the platform has no connector anymore", async () => {
    await expect(revokeConnection(CONNECTION, createDesk())).resolves.toBe("removed-only");
  });

  it("tells when the database did not remove it", async () => {
    await expect(revokeConnection(CONNECTION, createDesk(false))).resolves.toBe("failed");
  });
});

describe("revokeAllConnections", () => {
  it("revokes every connection of the person", async () => {
    const disconnect = givenPlatformAnswers(() =>
      Promise.resolve({ isSuccess: true, value: null }),
    );
    const desk = createDesk();

    await revokeAllConnections("pessoa-1", desk);

    expect(listConnections).toHaveBeenCalledWith("pessoa-1");
    expect(disconnect).toHaveBeenCalledOnce();
    expect(removeConnection).toHaveBeenCalledWith("pessoa-1", "conexao-1");
  });

  it("does nothing when the motor access is not configured", async () => {
    await expect(revokeAllConnections("pessoa-1", undefined)).resolves.toBeUndefined();
  });
});
