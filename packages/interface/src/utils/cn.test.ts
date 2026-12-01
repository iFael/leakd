import { describe, expect, it } from "vitest";

import { cn } from "./cn";

describe("cn", () => {
  it("joins classes and skips empty values", () => {
    expect(cn("p-2", undefined, false, "text-primary")).toBe("p-2 text-primary");
  });

  it("keeps the last class when two of them conflict", () => {
    expect(cn("p-2", "p-4")).toBe("p-4");
  });

  it("knows that the guide text sizes are sizes, not colors", () => {
    expect(cn("text-h1 text-foreground")).toBe("text-h1 text-foreground");
    expect(cn("text-small", "text-h1")).toBe("text-h1");
  });
});
