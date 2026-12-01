import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Button } from "./button";

afterEach(cleanup);

describe("Button", () => {
  it("renders the label as an accessible button", () => {
    render(<Button>Verificar meu app</Button>);

    const button = screen.getByRole("button", { name: "Verificar meu app" });

    expect(button.getAttribute("type")).toBe("button");
  });

  it("calls onClick when clicked", () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>Verificar</Button>);

    fireEvent.click(screen.getByRole("button"));

    expect(handleClick).toHaveBeenCalledOnce();
  });

  it("does not call onClick when disabled", () => {
    const handleClick = vi.fn();
    render(
      <Button onClick={handleClick} disabled>
        Verificar
      </Button>,
    );

    fireEvent.click(screen.getByRole("button"));

    expect(handleClick).not.toHaveBeenCalled();
  });

  it("gives a link the look of a button with asChild", () => {
    render(
      <Button asChild variant="secondary">
        <a href="/planos">Ver planos</a>
      </Button>,
    );
    const link = screen.getByRole("link", { name: "Ver planos" });
    expect(link.getAttribute("type")).toBeNull();
    expect(link.className).toContain("border-border");
    expect(screen.queryByRole("button")).toBeNull();
  });
});
