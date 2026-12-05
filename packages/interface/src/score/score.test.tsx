import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { Score } from "./score";

afterEach(cleanup);

describe("Score", () => {
  it("shows the score and names it for screen readers", () => {
    render(<Score value={42} />);

    expect(screen.getByRole("img", { name: "Nota 42 de 100" }).textContent).toBe("42");
  });

  it("rounds and keeps the score between 0 and 100", () => {
    render(
      <>
        <Score value={87.6} size="medium" />
        <Score value={140} />
        <Score value={-3} />
      </>,
    );

    expect(screen.getByRole("img", { name: "Nota 88 de 100" })).toBeTruthy();
    expect(screen.getByRole("img", { name: "Nota 100 de 100" })).toBeTruthy();
    expect(screen.getByRole("img", { name: "Nota 0 de 100" })).toBeTruthy();
  });

  it("uses the actual warning verdict even for a high score", () => {
    render(<Score value={100} status="warning" />);
    expect(
      screen
        .getByRole("img", { name: "Nota 100 de 100" })
        .classList.contains("text-status-warning"),
    ).toBe(true);
  });

  it("shows a dash when the app has not been checked yet", () => {
    render(<Score value={null} />);

    expect(screen.getByRole("img", { name: "Ainda sem nota" }).textContent).toBe("—");
  });
});
