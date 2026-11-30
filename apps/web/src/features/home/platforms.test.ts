import { describe, expect, it } from "vitest";

import { filterPlatforms } from "./platforms";

describe("filterPlatforms", () => {
  const platforms = ["GitHub", "GitLab", "Vercel"];

  it("ignores case and spaces around the query", () => {
    expect(filterPlatforms(platforms, "  git ")).toEqual(["GitHub", "GitLab"]);
  });

  it("returns everything for an empty query", () => {
    expect(filterPlatforms(platforms, "")).toEqual(platforms);
  });
});
