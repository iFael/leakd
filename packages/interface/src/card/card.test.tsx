import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { Card } from "./card";

afterEach(cleanup);

describe("Card", () => {
  it("names the region with its title", () => {
    render(<Card title="Como corrigir">Passo a passo</Card>);

    const region = screen.getByRole("region", { name: "Como corrigir" });

    expect(region.textContent).toContain("Passo a passo");
  });

  it("renders its content without a title", () => {
    render(<Card>Só o conteúdo</Card>);

    expect(screen.getByText("Só o conteúdo")).toBeTruthy();
    expect(screen.queryByRole("heading")).toBeNull();
  });
});
