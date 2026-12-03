import { randomBytes } from "node:crypto";

import { describe, expect, it } from "vitest";

import { CONNECTION_DESK_ERRORS, createConnectionDesk } from "./connection-desk";
import type { NewConnection } from "./connection-desk";
import { createConnectionVault } from "./connection-vault";
import type { MotorDatabase, MotorRow, MotorValue } from "./motor-database";

const VAULT = createConnectionVault(randomBytes(32).toString("base64"));
const OWNER = "8d0f6a4e-1111-4222-8333-944455556666";
const CONNECTION_ID = "2a0f6a4e-1111-4222-8333-944455556666";
const APP_ID = "1a0f6a4e-1111-4222-8333-944455556666";

const SUPABASE: NewConnection = {
  ownerId: OWNER,
  platform: "supabase",
  externalAccountId: "org-ana",
  accountLabel: "Ana",
  access: "acesso-de-exemplo",
};

interface Call {
  readonly statement: string;
  readonly values: readonly MotorValue[];
}

function fakeDatabase(rows: readonly MotorRow[] | Error, changedRows = 1) {
  const calls: Call[] = [];
  const answer = <T>(value: T) =>
    rows instanceof Error ? Promise.reject(rows) : Promise.resolve(value);
  const database: MotorDatabase = {
    execute: (statement, values) => {
      calls.push({ statement, values });
      return answer(changedRows);
    },
    queryRows: (statement, values) => {
      calls.push({ statement, values });
      return answer(rows instanceof Error ? [] : rows);
    },
  };
  return { database, calls };
}

function storedRow(sealedAccess: string | null): MotorRow {
  return {
    id: CONNECTION_ID,
    owner_id: OWNER,
    platform: "supabase",
    external_account_id: "org-ana",
    account_label: "Ana",
    sealed_access: sealedAccess,
  };
}

describe("connection desk, saving", () => {
  it("saves the access only sealed, never in the open", async () => {
    const { database, calls } = fakeDatabase([{ id: CONNECTION_ID }]);

    const saved = await createConnectionDesk(database, VAULT).saveConnection(SUPABASE);

    expect(saved).toEqual({ isSuccess: true, value: CONNECTION_ID });
    expect(calls[0]?.statement).toMatch(/on conflict \(owner_id, platform, external_account_id\)/);
    const sealed = String(calls[0]?.values[4]);
    expect(sealed).toMatch(/^v1:/);
    expect(VAULT.open(sealed, SUPABASE)).toBe("acesso-de-exemplo");
    expect(calls[0]?.values.slice(0, 4)).toEqual([OWNER, "supabase", "org-ana", "Ana"]);
  });

  it("saves nothing to seal when the platform gives short access", async () => {
    const { database, calls } = fakeDatabase([{ id: CONNECTION_ID }]);

    await createConnectionDesk(database, VAULT).saveConnection({
      ...SUPABASE,
      platform: "github",
      access: null,
    });

    expect(calls[0]?.values[4]).toBeNull();
  });

  it("says when the database is unavailable", async () => {
    const { database } = fakeDatabase(new Error("caiu"));

    await expect(createConnectionDesk(database, VAULT).saveConnection(SUPABASE)).resolves.toEqual({
      isSuccess: false,
      reason: CONNECTION_DESK_ERRORS.unavailable,
    });
  });
});

describe("connection desk, reading", () => {
  it("opens the access of a connection of the same person", async () => {
    const { database, calls } = fakeDatabase([storedRow(VAULT.seal("acesso", SUPABASE))]);

    const found = await createConnectionDesk(database, VAULT).getConnection(OWNER, CONNECTION_ID);

    expect(found).toEqual({
      isSuccess: true,
      value: { id: CONNECTION_ID, ...SUPABASE, access: "acesso" },
    });
    expect(calls[0]?.values).toEqual([CONNECTION_ID, OWNER]);
  });

  it("leaves the access empty when the vault cannot open it", async () => {
    const sealedForAnother = VAULT.seal("acesso", { ...SUPABASE, ownerId: "bruno" });
    const { database } = fakeDatabase([storedRow(sealedForAnother)]);

    const found = await createConnectionDesk(database, VAULT).getConnection(OWNER, CONNECTION_ID);

    expect(found.isSuccess && found.value?.access).toBeNull();
  });

  it("finds nothing for a connection of someone else", async () => {
    const { database } = fakeDatabase([]);

    await expect(
      createConnectionDesk(database, VAULT).getConnection(OWNER, CONNECTION_ID),
    ).resolves.toEqual({ isSuccess: true, value: null });
  });
});

describe("connection desk, listing", () => {
  it("lists every connection of the person", async () => {
    const { database, calls } = fakeDatabase([storedRow(null), { id: 7 }]);

    const listed = await createConnectionDesk(database, VAULT).listConnections(OWNER);

    expect(listed).toEqual({
      isSuccess: true,
      value: [{ id: CONNECTION_ID, ...SUPABASE, access: null }],
    });
    expect(calls[0]?.values).toEqual([OWNER]);
  });

  it("lists where an app is read from, skipping rows it does not understand", async () => {
    const row = { ...storedRow(null), platform: "github", kind: "code" };
    const { database } = fakeDatabase([
      { ...row, external_project_id: "9001", project_label: "ana/loja" },
      { ...row, kind: "planilha", external_project_id: "1", project_label: "x" },
    ]);

    const sources = await createConnectionDesk(database, VAULT).listAppSources(APP_ID);

    expect(sources.isSuccess && sources.value).toEqual([
      {
        kind: "code",
        externalProjectId: "9001",
        projectLabel: "ana/loja",
        connection: { ...SUPABASE, id: CONNECTION_ID, platform: "github", access: null },
      },
    ]);
  });
});

describe("connection desk, changing", () => {
  it("renews the access sealed again", async () => {
    const { database, calls } = fakeDatabase([]);

    await createConnectionDesk(database, VAULT).renewAccess(
      { id: CONNECTION_ID, ...SUPABASE },
      "acesso-novo",
    );

    expect(calls[0]?.values.slice(0, 2)).toEqual([CONNECTION_ID, OWNER]);
    expect(VAULT.open(String(calls[0]?.values[2]), SUPABASE)).toBe("acesso-novo");
  });

  it("removes only a connection of the same person", async () => {
    const { database, calls } = fakeDatabase([], 0);

    await expect(
      createConnectionDesk(database, VAULT).removeConnection(OWNER, CONNECTION_ID),
    ).resolves.toEqual({ isSuccess: false, reason: CONNECTION_DESK_ERRORS.notFound });
    expect(calls[0]?.statement).toMatch(/where id = \$1 and owner_id = \$2$/);
  });

  it("links and unlinks an app to a project", async () => {
    const { database, calls } = fakeDatabase([]);
    const desk = createConnectionDesk(database, VAULT);

    await desk.linkAppSource({
      appId: APP_ID,
      ownerId: OWNER,
      kind: "code",
      connectionId: CONNECTION_ID,
      externalProjectId: "9001",
      projectLabel: "ana/loja",
    });
    await desk.unlinkAppSource(APP_ID, OWNER, "code");

    expect(calls[0]?.values).toEqual([APP_ID, OWNER, "code", CONNECTION_ID, "9001", "ana/loja"]);
    expect(calls[1]?.values).toEqual([APP_ID, OWNER, "code"]);
  });
});
