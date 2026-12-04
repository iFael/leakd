import { describe, expect, it } from "vitest";

import { platformWords } from "./platform-words";

describe("platformWords", () => {
  it("speaks of the Vercel in the feminine", () => {
    expect(platformWords("Vercel")).toEqual({
      the: "a Vercel",
      at: "na Vercel",
      to: "à Vercel",
      of: "da Vercel",
    });
  });

  it("speaks of the GitHub in the masculine", () => {
    expect(platformWords("GitHub")).toEqual({
      the: "o GitHub",
      at: "no GitHub",
      to: "ao GitHub",
      of: "do GitHub",
    });
  });
});
