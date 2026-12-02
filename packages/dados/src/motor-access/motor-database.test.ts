import { describe, expect, it } from "vitest";

import { connectMotorDatabase, isMotorDatabaseUrl } from "./motor-database";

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
