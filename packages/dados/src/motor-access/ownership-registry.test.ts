import { describe, expect, it } from "vitest";

import type { MotorDatabase, MotorValue } from "./motor-database";
import { createOwnershipRegistry, OWNERSHIP_REGISTRY_ERRORS } from "./ownership-registry";

const APP_ID = "8d0f6a4e-1111-4222-8333-944455556666";

function fakeDatabase(changedRows: number | Error): {
  readonly database: MotorDatabase;
  readonly calls: { statement: string; values: readonly MotorValue[] }[];
} {
  const calls: { statement: string; values: readonly MotorValue[] }[] = [];
  const database: MotorDatabase = {
    execute: (statement, values) => {
      calls.push({ statement, values });
      return changedRows instanceof Error
        ? Promise.reject(changedRows)
        : Promise.resolve(changedRows);
    },
    queryRows: () => Promise.resolve([]),
  };
  return { database, calls };
}

describe("ownership registry", () => {
  it("records the proof with the method sent apart from the command", async () => {
    const { database, calls } = fakeDatabase(1);
    await expect(createOwnershipRegistry(database).recordProof(APP_ID, "dns-txt")).resolves.toEqual(
      { isSuccess: true, value: null },
    );
    expect(calls).toHaveLength(1);
    expect(calls[0]?.statement).toMatch(/ownership_verified_at = now\(\) where id = \$1$/);
    expect(calls[0]?.values).toEqual([APP_ID, "dns-txt"]);
  });

  it("clears the proof", async () => {
    const { database, calls } = fakeDatabase(1);
    await expect(createOwnershipRegistry(database).clearProof(APP_ID)).resolves.toEqual({
      isSuccess: true,
      value: null,
    });
    expect(calls[0]?.statement).toMatch(/ownership_method = null/);
    expect(calls[0]?.values).toEqual([APP_ID]);
  });

  it("says when the app does not exist", async () => {
    const { database } = fakeDatabase(0);
    await expect(createOwnershipRegistry(database).clearProof(APP_ID)).resolves.toEqual({
      isSuccess: false,
      reason: OWNERSHIP_REGISTRY_ERRORS.notFound,
    });
  });

  it("says when the database cannot be reached, without showing the error", async () => {
    const { database } = fakeDatabase(new Error("detalhe interno"));
    await expect(
      createOwnershipRegistry(database).recordProof(APP_ID, "meta-tag"),
    ).resolves.toEqual({ isSuccess: false, reason: OWNERSHIP_REGISTRY_ERRORS.unavailable });
  });
});
