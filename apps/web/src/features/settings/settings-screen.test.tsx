// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { SettingsScreen } from "./settings-screen";

vi.mock("@/features/session/sign-out-action", () => ({ signOut: vi.fn() }));

afterEach(cleanup);

describe("SettingsScreen", () => {
  it("shows every section of the settings", () => {
    render(<SettingsScreen />);

    for (const section of ["Conta", "Avisos", "Conexões", "Plano"]) {
      expect(screen.getByRole("region", { name: section })).toBeTruthy();
    }
    expect(screen.getByText("Plano Inicial")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Trocar plano" }).getAttribute("href")).toBe("/planos");
  });

  it("names each alert switch and starts with the defaults", () => {
    render(<SettingsScreen />);

    const whatsapp = screen.getByRole("switch", { name: "WhatsApp para problemas graves" });
    expect(whatsapp.getAttribute("aria-checked")).toBe("false");

    fireEvent.click(whatsapp);
    expect(whatsapp.getAttribute("aria-checked")).toBe("true");
  });

  it("disconnects and reconnects a platform", () => {
    render(<SettingsScreen />);

    fireEvent.click(screen.getByRole("button", { name: "Desconectar o GitHub" }));
    expect(screen.getByText("desconectado")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Conectar o GitHub" }));
    expect(screen.queryByText("desconectado")).toBeNull();
  });

  it("does not let the account be deleted yet", () => {
    render(<SettingsScreen />);

    const deleteButton = screen.getByRole<HTMLButtonElement>("button", {
      name: "Excluir conta e dados (em breve)",
    });
    expect(deleteButton.disabled).toBe(true);
  });
});
