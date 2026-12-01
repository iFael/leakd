import { describe, expect, it } from "vitest";

import { isPublicPath, signInRedirectPath } from "./public-paths";

describe("isPublicPath", () => {
  it.each(["/entrar", "/entrar/senha", "/auth/retorno"])("lets anyone open %s", (path) => {
    expect(isPublicPath(path)).toBe(true);
  });

  it.each(["/", "/meus-apps", "/configuracoes", "/entrarx", "/boas-vindas"])(
    "asks for sign-in on %s",
    (path) => {
      expect(isPublicPath(path)).toBe(false);
    },
  );
});

describe("signInRedirectPath", () => {
  it("sends the home page straight to sign-in", () => {
    expect(signInRedirectPath("/")).toBe("/entrar");
  });

  it("remembers the screen the person wanted to open", () => {
    expect(signInRedirectPath("/meus-apps")).toBe("/entrar?voltar=%2Fmeus-apps");
  });
});
