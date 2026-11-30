import { describe, expect, it } from "vitest";

import { parseEnvironment } from "./environment";

const VALID_SOURCE = { NEXT_PUBLIC_SITE_URL: "https://leakd.com.br" };

describe("parseEnvironment", () => {
  it("returns the values when the configuration is valid", () => {
    expect(parseEnvironment(VALID_SOURCE)).toEqual(VALID_SOURCE);
  });

  it("accepts http for local development", () => {
    const source = { NEXT_PUBLIC_SITE_URL: "http://localhost:3000" };
    expect(parseEnvironment(source)).toEqual(source);
  });

  it("names the missing variable", () => {
    expect(() => parseEnvironment({})).toThrow(/NEXT_PUBLIC_SITE_URL/);
  });

  it("rejects a value that is not a web address", () => {
    expect(() => parseEnvironment({ NEXT_PUBLIC_SITE_URL: "leakd" })).toThrow(
      /Configuração inválida/,
    );
  });

  it("rejects addresses that are not http or https", () => {
    expect(() => parseEnvironment({ NEXT_PUBLIC_SITE_URL: "ftp://leakd.com.br" })).toThrow();
  });
});
