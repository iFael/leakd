import { readCurrentPerson } from "@leakd/dados";
import type { ConnectionDesk, StoredConnection } from "@leakd/dados/motor";
import { revalidatePath } from "next/cache";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { getConnectionDesk, getEventLog } from "@/shared/motor/motor-services";

import { disconnectPlatform } from "./disconnect-action";
import { DISCONNECT_MESSAGES } from "./disconnect-state";
import { revokeConnection } from "./revoke-connection";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/shared/supabase/server-client", () => ({
  createSupabaseServerClient: vi.fn(() => Promise.resolve({})),
}));
vi.mock("@/shared/motor/motor-services", () => ({
  getConnectionDesk: vi.fn(),
  getEventLog: vi.fn(),
}));
vi.mock("@leakd/dados", () => ({ readCurrentPerson: vi.fn() }));
vi.mock("./revoke-connection", () => ({ revokeConnection: vi.fn() }));

const CONNECTION_ID = "6f1c2a3b-4d5e-4f60-8a7b-9c0d1e2f3a4b";
const CONNECTION: StoredConnection = {
  id: CONNECTION_ID,
  ownerId: "pessoa-1",
  platform: "vercel",
  externalAccountId: "time-1",
  accountLabel: "ana",
  access: null,
};

const getConnection = vi.fn();
const eventLog = { record: vi.fn(() => Promise.resolve()) };

function formWith(connectionId: string): FormData {
  const formData = new FormData();
  formData.set("conexao", connectionId);
  return formData;
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(readCurrentPerson).mockResolvedValue({
    isSuccess: true,
    value: { id: "pessoa-1", email: "" },
  });
  vi.mocked(getConnectionDesk).mockReturnValue({ getConnection } as unknown as ConnectionDesk);
  vi.mocked(getEventLog).mockReturnValue(eventLog);
  getConnection.mockResolvedValue({ isSuccess: true, value: CONNECTION });
  vi.mocked(revokeConnection).mockResolvedValue("revoked");
});

describe("disconnectPlatform", () => {
  it("looks the connection up only among the person's own and revokes it", async () => {
    await expect(disconnectPlatform({}, formWith(CONNECTION_ID))).resolves.toEqual({});

    expect(getConnection).toHaveBeenCalledWith("pessoa-1", CONNECTION_ID);
    expect(revokeConnection).toHaveBeenCalledWith(CONNECTION, expect.anything());
    expect(revalidatePath).toHaveBeenCalledWith("/configuracoes");
    expect(eventLog.record).toHaveBeenCalledWith(
      expect.objectContaining({ event: "connection.removed", outcome: "revoked" }),
    );
  });

  it("asks the person to check the platform when it did not confirm", async () => {
    vi.mocked(revokeConnection).mockResolvedValue("removed-only");

    await expect(disconnectPlatform({}, formWith(CONNECTION_ID))).resolves.toEqual({
      message: DISCONNECT_MESSAGES.removedOnly("Vercel"),
    });
  });

  it("refuses anything that is not a connection id", async () => {
    const answer = await disconnectPlatform({}, formWith("1 or 1=1"));

    expect(answer).toEqual({ message: DISCONNECT_MESSAGES.notFound, isError: true });
    expect(getConnection).not.toHaveBeenCalled();
  });

  it("does nothing with a connection of someone else", async () => {
    getConnection.mockResolvedValue({ isSuccess: true, value: null });

    const answer = await disconnectPlatform({}, formWith(CONNECTION_ID));

    expect(answer).toEqual({ message: DISCONNECT_MESSAGES.notFound, isError: true });
    expect(revokeConnection).not.toHaveBeenCalled();
  });

  it("tells when it could not disconnect", async () => {
    vi.mocked(revokeConnection).mockResolvedValue("failed");

    const answer = await disconnectPlatform({}, formWith(CONNECTION_ID));

    expect(answer).toEqual({ message: DISCONNECT_MESSAGES.unavailable, isError: true });
    expect(revalidatePath).not.toHaveBeenCalled();
  });
});
