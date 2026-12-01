import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Progress } from "./progress";

afterEach(cleanup);

describe("Progress", () => {
  it("tells screen readers how far it is", () => {
    render(<Progress value={2} max={6} label="Andamento da análise" valueText="2 de 6 passos" />);
    const bar = screen.getByRole("progressbar", { name: "Andamento da análise" });
    expect(bar.getAttribute("aria-valuenow")).toBe("2");
    expect(bar.getAttribute("aria-valuemax")).toBe("6");
    expect(bar.getAttribute("aria-valuetext")).toBe("2 de 6 passos");
  });

  it("fills the bar in proportion to the value", () => {
    render(<Progress value={3} max={4} label="Passos" valueText="3 de 4" />);
    const indicator = screen.getByRole("progressbar").firstElementChild;
    expect(indicator?.getAttribute("style")).toContain("translateX(-25%)");
  });
});
