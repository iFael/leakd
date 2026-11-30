import { describe, expect, it } from "vitest";

import { fail, succeed } from "./result";

describe("result", () => {
  it("creates a success carrying the value", () => {
    const result = succeed(42);

    expect(result).toEqual({ isSuccess: true, value: 42 });
  });

  it("creates a failure carrying the reason", () => {
    const result = fail<number>("Tempo esgotado");

    expect(result).toEqual({ isSuccess: false, reason: "Tempo esgotado" });
  });
});
