import { describe, expect, it } from "vitest";

import { isAddressOnDomains } from "./hosting-proof";

describe("isAddressOnDomains", () => {
  it("finds the app address among the project domains, with or without www", () => {
    expect(isAddressOnDomains("https://loja.com.br/", ["loja.com.br"])).toBe(true);
    expect(isAddressOnDomains("https://www.loja.com.br", ["Loja.com.br"])).toBe(true);
    expect(isAddressOnDomains("https://loja.com.br", ["www.loja.com.br"])).toBe(true);
  });

  it("does not accept a different name that only looks alike", () => {
    expect(isAddressOnDomains("https://loja.com.br", ["minhaloja.com.br"])).toBe(false);
    expect(isAddressOnDomains("https://loja.com.br", ["loja.com.br.golpe.com"])).toBe(false);
    expect(isAddressOnDomains("https://app.loja.com.br", ["loja.com.br"])).toBe(false);
    expect(isAddressOnDomains("não é endereço", ["loja.com.br"])).toBe(false);
    expect(isAddressOnDomains("https://loja.com.br", [])).toBe(false);
  });
});
