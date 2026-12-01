import { describe, expect, it } from "vitest";

import { PLANS, isPriceDefined } from "./plans";

describe("isPriceDefined", () => {
  it("knows which plans already have a price", () => {
    expect(PLANS.map((plan) => [plan.id, isPriceDefined(plan)])).toEqual([
      ["starter", true],
      ["business", false],
      ["freelancer", false],
    ]);
  });
});
