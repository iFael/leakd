import { describe, expect, it } from "vitest";

import { shortProjectName } from "./example-projects";

describe("shortProjectName", () => {
  it("drops the account name", () => {
    expect(shortProjectName({ name: "minha-conta/meuapp", details: "" })).toBe("meuapp");
  });

  it("keeps names without an account", () => {
    expect(shortProjectName({ name: "meuapp", details: "" })).toBe("meuapp");
  });
});
