import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Input } from "./input";

afterEach(cleanup);

describe("Input", () => {
  it("passes the typed text to onChange", () => {
    const handleChange = vi.fn();
    render(<Input aria-label="Link do seu app" onChange={handleChange} />);
    fireEvent.change(screen.getByLabelText("Link do seu app"), {
      target: { value: "meuapp.com" },
    });
    expect(handleChange).toHaveBeenCalledOnce();
  });

  it("keeps the extra classes from the screen", () => {
    render(<Input aria-label="Busca" className="w-full" />);
    expect(screen.getByLabelText("Busca").className).toContain("w-full");
  });
});
