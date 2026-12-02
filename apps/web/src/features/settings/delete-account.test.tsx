// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DeleteAccount } from "./delete-account";
import { deleteAccount } from "./delete-account-action";

vi.mock("./delete-account-action", () => ({ deleteAccount: vi.fn() }));

const deleteMock = vi.mocked(deleteAccount);

afterEach(cleanup);

describe("DeleteAccount", () => {
  it("asks for a clear confirmation before deleting, and can be cancelled", () => {
    render(<DeleteAccount />);

    fireEvent.click(screen.getByRole("button", { name: "Excluir conta e dados" }));

    expect(screen.getByRole("form", { name: "Confirmar exclusão da conta" })).toBeTruthy();
    expect(screen.getByText(/Não tem como desfazer/)).toBeTruthy();
    expect(screen.getByRole("textbox", { name: "Digite EXCLUIR para confirmar" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(screen.queryByRole("form")).toBeNull();
  });

  it("shows why the account was not deleted", async () => {
    deleteMock.mockResolvedValue({ errorMessage: "Digite EXCLUIR para confirmar." });
    render(<DeleteAccount />);

    fireEvent.click(screen.getByRole("button", { name: "Excluir conta e dados" }));
    fireEvent.click(screen.getByRole("button", { name: "Excluir para sempre" }));

    await waitFor(() => {
      expect(screen.getByRole("alert").textContent).toBe("Digite EXCLUIR para confirmar.");
    });
  });
});
