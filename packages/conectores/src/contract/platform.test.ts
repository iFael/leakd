import { describe, expect, it } from "vitest";

import { isPlatformId, PLATFORM_IDS, PLATFORM_READS } from "./platform";

describe("platforms", () => {
  it("knows each platform and what it reads", () => {
    expect(PLATFORM_IDS.map((id) => PLATFORM_READS[id])).toEqual(["code", "hosting", "database"]);
  });

  it("tells a known platform from any other text", () => {
    expect(isPlatformId("github")).toBe(true);
    expect(isPlatformId("gitlab")).toBe(false);
    expect(isPlatformId("constructor")).toBe(false);
  });
});
