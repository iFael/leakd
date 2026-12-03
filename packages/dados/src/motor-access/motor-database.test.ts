import { describe, expect, it, vi } from "vitest";

import {
  connectMotorDatabase,
  isConnectionFailure,
  isMotorDatabaseUrl,
  withOneRetry,
} from "./motor-database";

// Montado na hora: o texto do arquivo não deve parecer um endereço com senha de verdade.
function databaseUrl(user: string, password = "senha-de-exemplo"): string {
  return ["postgresql://", user, ":", password, "@banco.exemplo:6543/postgres"].join("");
}

describe("isMotorDatabaseUrl", () => {
  it("accepts the motor user, with or without the project code", () => {
    expect(isMotorDatabaseUrl(databaseUrl("leakd_motor"))).toBe(true);
    expect(isMotorDatabaseUrl(databaseUrl("leakd_motor.abcdefghijklmnopqrst"))).toBe(true);
    expect(isMotorDatabaseUrl(databaseUrl("leakd_motor").replace("postgresql:", "postgres:"))).toBe(
      true,
    );
  });

  it("refuses the main database user, which can change everything", () => {
    expect(isMotorDatabaseUrl(databaseUrl("postgres"))).toBe(false);
    expect(isMotorDatabaseUrl(databaseUrl("postgres.abcdefghijklmnopqrst"))).toBe(false);
    expect(isMotorDatabaseUrl(databaseUrl("leakd_motor_x"))).toBe(false);
  });

  it("refuses addresses without a password or that are not a database", () => {
    expect(isMotorDatabaseUrl(databaseUrl("leakd_motor", ""))).toBe(false);
    expect(isMotorDatabaseUrl(databaseUrl("leakd_motor").replace("postgresql:", "https:"))).toBe(
      false,
    );
    expect(isMotorDatabaseUrl("não é endereço")).toBe(false);
  });
});

describe("connectMotorDatabase", () => {
  it("does not connect with another user", () => {
    expect(() => connectMotorDatabase(databaseUrl("postgres"))).toThrow(/leakd_motor/);
  });

  it("connects lazily with the motor user", () => {
    // O postgres.js só abre a conexão no primeiro comando.
    expect(connectMotorDatabase(databaseUrl("leakd_motor"))).toHaveProperty("execute");
  });
});

describe("isConnectionFailure", () => {
  it("tells a connection failure apart from a refused command", () => {
    const failures = [
      new Error("sem código"),
      { code: "CONNECT_TIMEOUT" },
      { code: "ECONNRESET" },
      { code: "08006" },
      { code: "57P01" },
      { code: "28P01" },
      { code: "XX000" },
    ];
    const refusals = [{ code: "42501" }, { code: "23505" }, { code: "LK429" }];

    expect(failures.map(isConnectionFailure)).toEqual(failures.map(() => true));
    expect(refusals.map(isConnectionFailure)).toEqual(refusals.map(() => false));
  });
});

describe("withOneRetry", () => {
  const noWait = (): Promise<void> => Promise.resolve();

  it("tries again once when the connection fails", async () => {
    const run = vi
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce({ code: "CONNECTION_CLOSED" })
      .mockResolvedValueOnce("ok");

    await expect(withOneRetry(run, noWait)).resolves.toBe("ok");
    expect(run).toHaveBeenCalledTimes(2);
  });

  it("never repeats a command the database refused, nor tries a third time", async () => {
    const refused = vi.fn<() => Promise<string>>().mockRejectedValue({ code: "42501" });
    const down = vi.fn<() => Promise<string>>().mockRejectedValue({ code: "08006" });

    await expect(withOneRetry(refused, noWait)).rejects.toEqual({ code: "42501" });
    await expect(withOneRetry(down, noWait)).rejects.toEqual({ code: "08006" });
    expect(refused).toHaveBeenCalledTimes(1);
    expect(down).toHaveBeenCalledTimes(2);
  });
});
