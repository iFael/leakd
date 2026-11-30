import { describe, expect, it } from "vitest";

import { EXAMPLE_ANALYSIS } from "@/features/analysis/example-analysis";

import { locateFinding } from "./locate-finding";

describe("locateFinding", () => {
  it("finds the position in the result order and the next finding", () => {
    const located = locateFinding(EXAMPLE_ANALYSIS, "banco-aberto");

    expect(located?.position).toBe(1);
    expect(located?.total).toBe(3);
    expect(located?.nextFinding?.id).toBe("chave-exposta");
  });

  it("has no next finding for the last one", () => {
    const located = locateFinding(EXAMPLE_ANALYSIS, "admin-sem-login");

    expect(located?.position).toBe(3);
    expect(located?.nextFinding).toBeUndefined();
  });

  it("returns nothing for an unknown finding", () => {
    expect(locateFinding(EXAMPLE_ANALYSIS, "nao-existe")).toBeUndefined();
  });
});
