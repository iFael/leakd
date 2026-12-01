import { describe, expect, it } from "vitest";

import { afterSignInPath } from "./after-sign-in-path";

describe("afterSignInPath", () => {
  it("goes back to the screen the person wanted", () => {
    expect(afterSignInPath("/configuracoes")).toBe("/configuracoes");
  });

  it.each([null, undefined, ""])("goes to my apps when nothing was asked (%s)", (path) => {
    expect(afterSignInPath(path)).toBe("/meus-apps");
  });

  it.each([
    "https://golpe.com",
    "//golpe.com",
    "/\\golpe.com",
    "golpe",
    "/\t/golpe.com",
    "/\n/golpe.com",
    "/\r/golpe.com",
  ])("never leaves the Leakd (%s)", (path) => {
    expect(afterSignInPath(path)).toBe("/meus-apps");
  });
});

describe("afterSignInPath keeping the details", () => {
  it("keeps the search and the anchor of the screen", () => {
    expect(afterSignInPath("/apps/1?aba=falhas#topo")).toBe("/apps/1?aba=falhas#topo");
  });
});
