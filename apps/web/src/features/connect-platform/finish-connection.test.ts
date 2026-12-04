import type { Connector } from "@leakd/conectores";
import { readCurrentPerson } from "@leakd/dados";
import type { ConnectionDesk } from "@leakd/dados/motor";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { getConnectors } from "@/shared/motor/connectors";
import { getConnectionDesk, getEventLog } from "@/shared/motor/motor-services";

import { finishConnection } from "./finish-connection";

vi.mock("server-only", () => ({}));
vi.mock("@/shared/motor/connectors", () => ({ getConnectors: vi.fn() }));
vi.mock("@/shared/motor/motor-services", () => ({
  getConnectionDesk: vi.fn(),
  getEventLog: vi.fn(),
}));
vi.mock("@/shared/supabase/server-client", () => ({
  createSupabaseServerClient: vi.fn(() => Promise.resolve({})),
}));
vi.mock("@leakd/dados", () => ({ readCurrentPerson: vi.fn() }));

const GRANT = { externalAccountId: "123", accountLabel: "ana", access: null };
const completeAuthorization = vi.fn();
const saveConnection = vi.fn();

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(getConnectors).mockReturnValue([
    { id: "github", completeAuthorization } as unknown as Connector,
  ]);
  vi.mocked(getConnectionDesk).mockReturnValue({ saveConnection } as unknown as ConnectionDesk);
  vi.mocked(getEventLog).mockReturnValue({ record: vi.fn(() => Promise.resolve()) });
  vi.mocked(readCurrentPerson).mockResolvedValue({
    isSuccess: true,
    value: { id: "pessoa-1", email: "" },
  });
  completeAuthorization.mockResolvedValue({ isSuccess: true, value: GRANT });
  saveConnection.mockResolvedValue({ isSuccess: true, value: "conexao-1" });
});

function query(state: string): URLSearchParams {
  return new URLSearchParams({ state, installation_id: "123", code: "c" });
}

describe("finishConnection", () => {
  it("saves the account the platform confirmed for the person and goes to the projects", async () => {
    await expect(finishConnection("github", query("e1"), "e1")).resolves.toBe(
      "/conectar/projetos?conexao=conexao-1",
    );
    expect(saveConnection).toHaveBeenCalledWith({
      ownerId: "pessoa-1",
      platform: "github",
      ...GRANT,
    });
  });

  it("refuses a return that was not started here", async () => {
    await expect(finishConnection("github", query("outro"), "e1")).resolves.toBe(
      "/conectar?plataforma=GitHub&erro=expirado",
    );
    await expect(finishConnection("github", query("e1"), undefined)).resolves.toContain(
      "erro=expirado",
    );
    expect(completeAuthorization).not.toHaveBeenCalled();
  });
});

describe("finishConnection, when the platform says no", () => {
  it("tells when the platform did not confirm the account", async () => {
    completeAuthorization.mockResolvedValue({ isSuccess: false, reason: "authorization-refused" });

    await expect(finishConnection("github", query("e1"), "e1")).resolves.toContain("erro=recusado");
    expect(saveConnection).not.toHaveBeenCalled();
  });

  it("tells when the account is not the person's own", async () => {
    completeAuthorization.mockResolvedValue({ isSuccess: false, reason: "account-not-owned" });

    await expect(finishConnection("github", query("e1"), "e1")).resolves.toContain(
      "erro=outra-conta",
    );
    expect(saveConnection).not.toHaveBeenCalled();
  });

  it("tells when the account could not be saved", async () => {
    saveConnection.mockResolvedValue({ isSuccess: false, reason: "x" });

    await expect(finishConnection("github", query("e1"), "e1")).resolves.toContain(
      "erro=indisponivel",
    );
  });

  it("ignores a platform the Leakd does not connect to", async () => {
    await expect(finishConnection("netlify", query("e1"), "e1")).resolves.toBe("/conectar");
  });
});
