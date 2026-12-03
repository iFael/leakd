// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { SettingsScreen, SettingsUnavailable } from "./settings-screen";

vi.mock("@/features/session/sign-out-action", () => ({ signOut: vi.fn() }));
vi.mock("./account-actions", () => ({ saveAccountName: vi.fn() }));
vi.mock("./delete-account-action", () => ({ deleteAccount: vi.fn() }));
vi.mock("./alert-actions", () => ({ saveAlert: vi.fn() }));

afterEach(cleanup);

const ACCOUNT = {
  name: "Ana Souza",
  email: "ana@exemplo.com",
  alerts: { newProblemEmail: true, weeklySummary: false },
};

describe("SettingsScreen", () => {
  it("shows every section of the settings", () => {
    render(<SettingsScreen account={ACCOUNT} />);

    for (const section of ["Conta", "Avisos", "Conexões", "Plano"]) {
      expect(screen.getByRole("region", { name: section })).toBeTruthy();
    }
    expect(screen.getByText("Plano Inicial")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Trocar plano" }).getAttribute("href")).toBe("/planos");
  });

  it("shows the real name and the login e-mail, which cannot be edited here", () => {
    render(<SettingsScreen account={ACCOUNT} />);

    expect(screen.getByRole<HTMLInputElement>("textbox", { name: "Nome" }).value).toBe("Ana Souza");
    const email = screen.getByRole<HTMLInputElement>("textbox", { name: "E-mail" });
    expect(email.value).toBe("ana@exemplo.com");
    expect(email.readOnly).toBe(true);
    expect(screen.getByRole("button", { name: "Salvar nome" })).toBeTruthy();
  });

  it("shows the alerts the person chose, without WhatsApp", () => {
    render(<SettingsScreen account={ACCOUNT} />);

    const newProblem = screen.getByRole("switch", {
      name: "E-mail quando aparecer um problema novo",
    });
    const weekly = screen.getByRole("switch", { name: "Resumo semanal" });
    expect(newProblem.getAttribute("aria-checked")).toBe("true");
    expect(weekly.getAttribute("aria-checked")).toBe("false");
    expect(screen.queryByText(/WhatsApp/)).toBeNull();
  });

  it("shows that no platform is connected yet", () => {
    render(<SettingsScreen account={ACCOUNT} />);

    expect(screen.getByText("Nenhuma plataforma conectada ainda.")).toBeTruthy();
  });
});

describe("SettingsUnavailable", () => {
  it("warns and still lets the person sign out", () => {
    render(<SettingsUnavailable />);

    expect(screen.getByRole("alert").textContent).toContain("Não conseguimos carregar");
    expect(screen.getByRole("button", { name: "Sair da conta" })).toBeTruthy();
  });
});
