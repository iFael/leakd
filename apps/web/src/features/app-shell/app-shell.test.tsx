// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AppShell } from "./app-shell";

const currentPath = vi.hoisted(() => ({ value: "/" }));

vi.mock("next/navigation", () => ({ usePathname: () => currentPath.value }));

afterEach(cleanup);

describe("AppShell", () => {
  it("shows the screen content inside the main region", () => {
    render(<AppShell>Conteúdo da tela</AppShell>);

    expect(screen.getByRole("main").textContent).toBe("Conteúdo da tela");
  });

  it("lets keyboard users skip the menu", () => {
    render(<AppShell>Tela</AppShell>);

    const skipLink = screen.getByRole("link", { name: "Pular para o conteúdo" });

    expect(skipLink.getAttribute("href")).toBe(`#${screen.getByRole("main").id}`);
  });

  it("links the logo back to the home screen", () => {
    render(<AppShell>Tela</AppShell>);

    const homeLink = screen.getByRole("link", { name: "Leakd, ir para o início" });

    expect(homeLink.getAttribute("href")).toBe("/");
  });

  it("marks the current screen in the menu", () => {
    currentPath.value = "/meus-apps";
    render(<AppShell>Tela</AppShell>);

    const menu = screen.getByRole("navigation", { name: "Menu principal" });
    const current = menu.querySelector('[aria-current="page"]');

    expect(current?.textContent).toBe("Meus apps");
  });

  it("names the account link for screen readers", () => {
    currentPath.value = "/configuracoes";
    render(<AppShell accountName="Ana Souza">Tela</AppShell>);

    const accountLink = screen.getByRole("link", { name: "Configurações" });

    expect(accountLink.getAttribute("aria-current")).toBe("page");
    expect(accountLink.textContent).toBe("A");
  });
});
