import { describe, expect, it } from "vitest";

import { readName } from "./account-name-state";

describe("readName", () => {
  it("reads the typed name, or an empty text", () => {
    const form = new FormData();
    expect(readName(form)).toBe("");

    form.set("nome", "Ana");
    expect(readName(form)).toBe("Ana");
  });
});
