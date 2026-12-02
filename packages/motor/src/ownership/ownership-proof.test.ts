import { describe, expect, it } from "vitest";

import { isOwnershipToken, ownershipDnsRecord, ownershipMetaTag } from "./ownership-proof";

// Montado na hora: o texto do arquivo não deve parecer uma chave de verdade.
const TOKEN = `lkd-${"ab".repeat(16)}`;

describe("ownership proof", () => {
  it("accepts only the token format the database creates", () => {
    expect(isOwnershipToken(TOKEN)).toBe(true);
    expect(isOwnershipToken(TOKEN.toUpperCase())).toBe(false);
    expect(isOwnershipToken(`${TOKEN}0`)).toBe(false);
    expect(isOwnershipToken(` ${TOKEN}`)).toBe(false);
    expect(isOwnershipToken("lkd-codigo-antigo")).toBe(false);
    expect(isOwnershipToken("")).toBe(false);
  });

  it("writes the line that goes in the page head", () => {
    expect(ownershipMetaTag(TOKEN)).toBe(`<meta name="leakd-verificacao" content="${TOKEN}">`);
  });

  it("writes the domain record under its own name", () => {
    expect(ownershipDnsRecord(TOKEN, "loja.com.br")).toEqual({
      name: "_leakd.loja.com.br",
      value: `leakd-verificacao=${TOKEN}`,
    });
  });
});
