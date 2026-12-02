// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { startOwnershipProof } from "@/features/prove-ownership/prove-ownership-actions";

import { LinkCheck } from "./link-check";

vi.mock("@/features/prove-ownership/prove-ownership-actions", () => ({
  startOwnershipProof: vi.fn(() => Promise.resolve({})),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

function submitAddress(address: string): void {
  fireEvent.change(screen.getByLabelText("Endereço do seu app"), { target: { value: address } });
  fireEvent.click(screen.getByRole("button", { name: "Verificar" }));
}

describe("LinkCheck", () => {
  it("saves the app and goes on to prove it is yours", async () => {
    render(<LinkCheck />);

    await act(async () => {
      submitAddress("meuapp.com.br");
      await Promise.resolve();
    });

    expect(startOwnershipProof).toHaveBeenCalledWith("https://meuapp.com.br");
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("explains when the app could not be saved", async () => {
    vi.mocked(startOwnershipProof).mockResolvedValueOnce({ errorMessage: "Tente de novo." });
    render(<LinkCheck />);

    await act(async () => {
      submitAddress("meuapp.com.br");
      await Promise.resolve();
    });

    expect(screen.getByRole("alert").textContent).toBe("Tente de novo.");
  });

  it("explains what to type when the address is not valid", () => {
    render(<LinkCheck />);

    submitAddress("meuapp");

    expect(startOwnershipProof).not.toHaveBeenCalled();
    expect(screen.getByRole("alert").textContent).toBe(
      "Digite o endereço do seu app, como meuapp.com.br.",
    );
  });
});
