// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { LinkCheck } from "./link-check";

const { push } = vi.hoisted(() => ({ push: vi.fn() }));

vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

afterEach(() => {
  cleanup();
  push.mockReset();
});

function submitAddress(address: string): void {
  fireEvent.change(screen.getByLabelText("Endereço do seu app"), { target: { value: address } });
  fireEvent.click(screen.getByRole("button", { name: "Verificar" }));
}

describe("LinkCheck", () => {
  it("asks to prove ownership of a valid address", () => {
    render(<LinkCheck />);

    submitAddress("meuapp.com.br");

    expect(push).toHaveBeenCalledWith("/provar?app=https%3A%2F%2Fmeuapp.com.br");
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("explains what to type when the address is not valid", () => {
    render(<LinkCheck />);

    submitAddress("meuapp");

    expect(push).not.toHaveBeenCalled();
    expect(screen.getByRole("alert").textContent).toBe(
      "Digite o endereço do seu app, como meuapp.com.br.",
    );
  });
});
