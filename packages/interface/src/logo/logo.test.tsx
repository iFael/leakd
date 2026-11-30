import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { Logo } from "./logo";

afterEach(cleanup);

describe("Logo", () => {
  it("shows the wordmark next to the crystal lock", () => {
    render(<Logo />);

    expect(screen.getByText("leakd")).toBeTruthy();
  });

  it("keeps the name for screen readers when the wordmark is hidden", () => {
    render(<Logo hasWordmark={false} />);

    expect(screen.queryByText("leakd")).toBeNull();
    expect(screen.getByText("Leakd")).toBeTruthy();
  });
});
