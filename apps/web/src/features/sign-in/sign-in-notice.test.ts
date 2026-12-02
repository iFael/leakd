import { describe, expect, it } from "vitest";

import { signInNotice, signInWithNoticePath } from "./sign-in-notice";

describe("signInNotice", () => {
  it("shows only the known notices", () => {
    expect(signInNotice("conta-excluida")).toBe("Sua conta e todos os seus dados foram excluídos.");
    expect(signInNotice("<script>")).toBeUndefined();
    expect(signInNotice("toString")).toBeUndefined();
    expect(signInNotice(["conta-excluida"])).toBeUndefined();
    expect(signInNotice(undefined)).toBeUndefined();
  });

  it("builds the address of the sign-in screen with the notice", () => {
    expect(signInWithNoticePath("conta-excluida")).toBe("/entrar?aviso=conta-excluida");
  });
});
