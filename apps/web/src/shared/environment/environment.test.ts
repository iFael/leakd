import { describe, expect, it } from "vitest";

import { parseEnvironment } from "./environment";

const VALID_SOURCE = {
  NEXT_PUBLIC_SITE_URL: "https://leakd.com.br",
  NEXT_PUBLIC_SUPABASE_URL: "https://projeto.supabase.co",
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_exemplo",
  NEXT_PUBLIC_TURNSTILE_SITE_KEY: "1x00000000000000000000AA",
};

describe("parseEnvironment", () => {
  it("returns the values when the configuration is valid", () => {
    expect(parseEnvironment(VALID_SOURCE)).toEqual(VALID_SOURCE);
  });

  it("accepts http for local development", () => {
    const source = {
      ...VALID_SOURCE,
      NEXT_PUBLIC_SITE_URL: "http://localhost:3000",
      NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:54321",
    };
    expect(parseEnvironment(source)).toEqual(source);
  });

  it("names the missing variable", () => {
    expect(() => parseEnvironment({})).toThrow(/NEXT_PUBLIC_SITE_URL/);
  });

  it("rejects a value that is not a web address", () => {
    expect(() => parseEnvironment({ ...VALID_SOURCE, NEXT_PUBLIC_SITE_URL: "leakd" })).toThrow(
      /Configuração inválida/,
    );
  });

  it("rejects addresses that are not http or https", () => {
    expect(() =>
      parseEnvironment({ ...VALID_SOURCE, NEXT_PUBLIC_SITE_URL: "ftp://leakd.com.br" }),
    ).toThrow();
  });

  it("rejects a secret key in place of the public key", () => {
    expect(() =>
      parseEnvironment({ ...VALID_SOURCE, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_secret_x" }),
    ).toThrow(/NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY/);
  });
});
