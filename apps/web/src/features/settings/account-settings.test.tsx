// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { saveAccountName } from "./account-actions";
import { AccountSettings } from "./account-settings";

vi.mock("./account-actions", () => ({ saveAccountName: vi.fn() }));

const saveMock = vi.mocked(saveAccountName);

afterEach(cleanup);

function submitName(name: string): void {
  fireEvent.change(screen.getByRole("textbox", { name: "Nome" }), { target: { value: name } });
  fireEvent.click(screen.getByRole("button", { name: "Salvar nome" }));
}

describe("AccountSettings", () => {
  it("tells when the name was saved", async () => {
    saveMock.mockResolvedValue({ outcome: "saved", name: "Ana" });
    render(<AccountSettings name="" email="ana@exemplo.com" />);

    submitName("Ana");

    await waitFor(() => {
      expect(screen.getByText("Nome salvo.")).toBeTruthy();
    });
    expect(screen.getByRole<HTMLInputElement>("textbox", { name: "Nome" }).value).toBe("Ana");
  });

  it("keeps the typed name and shows the error when saving fails", async () => {
    saveMock.mockResolvedValue({ outcome: "failed", errorMessage: "Deu ruim.", name: "Ana" });
    render(<AccountSettings name="" email="ana@exemplo.com" />);

    submitName("Ana");

    await waitFor(() => {
      expect(screen.getByRole("alert").textContent).toBe("Deu ruim.");
    });
    expect(screen.getByRole<HTMLInputElement>("textbox", { name: "Nome" }).value).toBe("Ana");
  });
});
