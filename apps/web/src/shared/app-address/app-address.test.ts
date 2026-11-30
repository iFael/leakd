import { describe, expect, it } from "vitest";

import { normalizeAppAddress } from "./app-address";

describe("normalizeAppAddress", () => {
  it.each([
    ["meuapp.com.br", "https://meuapp.com.br"],
    ["  meuapp.com.br  ", "https://meuapp.com.br"],
    ["https://meuapp.com.br/login?x=1", "https://meuapp.com.br"],
    ["http://meuapp.com.br", "http://meuapp.com.br"],
    ["MeuApp.com.br", "https://meuapp.com.br"],
  ])("accepts %s", (input, address) => {
    expect(normalizeAppAddress(input)).toBe(address);
  });

  it.each(["", "   ", "meuapp", "ftp://meuapp.com.br", "javascript://alert(1)", "https://"])(
    "rejects %j",
    (input) => {
      expect(normalizeAppAddress(input)).toBeUndefined();
    },
  );
});
