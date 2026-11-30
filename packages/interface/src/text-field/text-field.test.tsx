import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { TextField } from "./text-field";

afterEach(cleanup);

describe("TextField", () => {
  it("links the label to the input", () => {
    render(<TextField label="Link do seu app" />);

    const input = screen.getByLabelText("Link do seu app");

    expect(input.tagName).toBe("INPUT");
  });

  it("is valid when there is no error message", () => {
    render(<TextField label="Link do seu app" />);

    const input = screen.getByLabelText("Link do seu app");

    expect(input.getAttribute("aria-invalid")).toBe("false");
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("shows the error message and marks the input as invalid", () => {
    render(<TextField label="Link do seu app" errorMessage="Digite um link válido." />);

    const input = screen.getByLabelText("Link do seu app");
    const error = screen.getByRole("alert");

    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(input.getAttribute("aria-describedby")).toBe(error.id);
    expect(error.textContent).toBe("Digite um link válido.");
  });
});
