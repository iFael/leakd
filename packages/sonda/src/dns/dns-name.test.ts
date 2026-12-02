import { describe, expect, it } from "vitest";

import { normalizeDnsName } from "./dns-name";

describe("normalizeDnsName", () => {
  it.each([
    ["Exemplo.com.br.", "exemplo.com.br"],
    ["_dmarc.exemplo.com.br", "_dmarc.exemplo.com.br"],
    ["seletor._domainkey.exemplo.com", "seletor._domainkey.exemplo.com"],
  ])("accepts %s", (name, expected) => {
    expect(normalizeDnsName(name)).toBe(expected);
  });

  it.each([
    [""],
    ["localhost"],
    ["banco.internal"],
    ["servidor"],
    ["10.0.0.1"],
    ["::1"],
    ["-comeca-com-hifen.com"],
    ["tem espaco.com"],
    [`${"a".repeat(64)}.com`],
    [`${"a.".repeat(127)}com`],
  ])("refuses %j", (name) => {
    expect(normalizeDnsName(name)).toBeUndefined();
  });
});
