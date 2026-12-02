import { OWNERSHIP_CHECK_RESULTS } from "@leakd/motor";
import { describe, expect, it } from "vitest";

import { CONFIRMED_STATE, toOwnershipCheckState } from "./ownership-check-state";

describe("toOwnershipCheckState", () => {
  it("confirms only when the code was found", () => {
    expect(toOwnershipCheckState("confirmed", "meta-tag")).toEqual(CONFIRMED_STATE);
  });

  it("explains the missing code for each method", () => {
    expect(toOwnershipCheckState("code-not-found", "meta-tag").message).toMatch(/<head>/);
    expect(toOwnershipCheckState("code-not-found", "dns-txt").message).toMatch(/registro/);
  });

  it("has a plain message for every other result", () => {
    for (const result of OWNERSHIP_CHECK_RESULTS.filter((item) => item !== "confirmed")) {
      const state = toOwnershipCheckState(result, "meta-tag");
      expect(state.status).toBe("failed");
      expect(state.message.length).toBeGreaterThan(10);
    }
  });
});
