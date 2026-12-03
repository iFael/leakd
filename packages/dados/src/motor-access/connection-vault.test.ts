import { randomBytes } from "node:crypto";

import { describe, expect, it } from "vitest";

import { createConnectionVault } from "./connection-vault";

const KEY = randomBytes(32).toString("base64");
const ANA = { ownerId: "ana", platform: "supabase", externalAccountId: "org-ana" };

describe("createConnectionVault", () => {
  it("opens what it sealed, and the sealed text shows nothing of the access", () => {
    const vault = createConnectionVault(KEY);

    const sealed = vault.seal("acesso-de-exemplo", ANA);

    expect(sealed).toMatch(/^v1:[A-Za-z0-9+/]+=*$/);
    expect(sealed).not.toContain("acesso");
    expect(vault.open(sealed, ANA)).toBe("acesso-de-exemplo");
  });

  it("seals the same access differently every time", () => {
    const vault = createConnectionVault(KEY);

    expect(vault.seal("igual", ANA)).not.toBe(vault.seal("igual", ANA));
  });

  it("does not open with another key", () => {
    const sealed = createConnectionVault(KEY).seal("acesso", ANA);
    const otherVault = createConnectionVault(randomBytes(32).toString("base64"));

    expect(otherVault.open(sealed, ANA)).toBeUndefined();
  });

  it.each([
    ["another person", { ...ANA, ownerId: "bruno" }],
    ["another platform", { ...ANA, platform: "github" }],
    ["another account", { ...ANA, externalAccountId: "org-bruno" }],
  ])("does not open when copied to %s", (_case, binding) => {
    const vault = createConnectionVault(KEY);

    expect(vault.open(vault.seal("acesso", ANA), binding)).toBeUndefined();
  });
});

describe("createConnectionVault against tampering", () => {
  it("does not open a sealed text that was changed", () => {
    const vault = createConnectionVault(KEY);
    const sealed = vault.seal("acesso", ANA);
    const packed = Buffer.from(sealed.slice(3), "base64");
    packed[14] = (packed[14] ?? 0) ^ 1;

    expect(vault.open(`v1:${packed.toString("base64")}`, ANA)).toBeUndefined();
  });

  it.each(["", "v1:", "v2:QUJD", "texto-aberto", "v1:QUJD"])(
    "does not open something that is not a sealed access: %j",
    (sealed) => {
      expect(createConnectionVault(KEY).open(sealed, ANA)).toBeUndefined();
    },
  );

  it.each(["", "curta", randomBytes(16).toString("base64")])(
    "refuses a key that is not 32 bytes: %j",
    (key) => {
      expect(() => createConnectionVault(key)).toThrow("32 bytes");
    },
  );
});
