import { describe, expect, it } from "vitest";

import { parseCookie } from "./parse-cookie";

describe("parseCookie", () => {
  it("keeps the name and the locks, never the value", () => {
    const cookie = parseCookie("sessao=segredo; Path=/; Secure; HttpOnly; SameSite=Lax");

    expect(cookie).toEqual({ name: "sessao", isSecure: true, isHttpOnly: true, sameSite: "lax" });
    expect(JSON.stringify(cookie)).not.toContain("segredo");
  });

  it("reports missing locks", () => {
    expect(parseCookie("tema=escuro")).toEqual({
      name: "tema",
      isSecure: false,
      isHttpOnly: false,
      sameSite: undefined,
    });
  });
});
