import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Switch } from "./switch";

afterEach(cleanup);

describe("Switch", () => {
  it("turns on and off and tells who is listening", () => {
    const handleChange = vi.fn();
    render(<Switch aria-label="Resumo semanal" onCheckedChange={handleChange} />);
    const toggle = screen.getByRole("switch", { name: "Resumo semanal" });
    expect(toggle.getAttribute("aria-checked")).toBe("false");

    fireEvent.click(toggle);

    expect(toggle.getAttribute("aria-checked")).toBe("true");
    expect(handleChange).toHaveBeenCalledWith(true);
  });
});
