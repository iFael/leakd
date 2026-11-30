import { describe, expect, it } from "vitest";

import { filterPlatforms, findPlatform } from "./platforms";

describe("filterPlatforms", () => {
  const platforms = ["GitHub", "GitLab", "Vercel"];

  it("ignores case and spaces around the query", () => {
    expect(filterPlatforms(platforms, "  git ")).toEqual(["GitHub", "GitLab"]);
  });

  it("returns everything for an empty query", () => {
    expect(filterPlatforms(platforms, "")).toEqual(platforms);
  });
});

describe("findPlatform", () => {
  it("finds a platform by its exact name", () => {
    expect(findPlatform("Vercel")).toBe("Vercel");
  });

  it("ignores names that are not on the list", () => {
    expect(findPlatform("<script>")).toBeUndefined();
    expect(findPlatform(undefined)).toBeUndefined();
  });
});
