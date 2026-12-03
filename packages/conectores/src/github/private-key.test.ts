import { generateKeyPairSync } from "node:crypto";

import { describe, expect, it } from "vitest";

import { normalizePrivateKey } from "./private-key";

const { privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const PKCS1 = privateKey.export({ type: "pkcs1", format: "pem" });

describe("normalizePrivateKey", () => {
  it("reads the key the way the panels keep it", () => {
    const versions = [
      PKCS1,
      PKCS1.replaceAll("\n", "\\n"),
      PKCS1.replaceAll("\n", " "),
      PKCS1.replaceAll("\n", "\r\n"),
      `"${PKCS1}"`,
      Buffer.from(PKCS1).toString("base64"),
    ];

    for (const version of versions) expect(normalizePrivateKey(version)).toBe(PKCS1);
  });

  it("refuses what is not a private key", () => {
    expect(normalizePrivateKey("chave")).toBeUndefined();
    expect(
      normalizePrivateKey("-----BEGIN RSA PRIVATE KEY-----\nAAAA\n-----END RSA PRIVATE KEY-----"),
    ).toBeUndefined();
  });
});
