// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ConnectPlatformScreen } from "./connect-platform-screen";
import { ProjectPicker } from "./project-picker";

vi.mock("./link-project-action", () => ({ linkProject: vi.fn() }));

afterEach(cleanup);

describe("ConnectPlatformScreen", () => {
  it("explains what the Leakd can and cannot do and leads to the platform", () => {
    render(<ConnectPlatformScreen platform="GitHub" connectorId="github" />);

    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Conectar o GitHub");
    expect(screen.getByText("Alterar, apagar ou publicar nada")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Autorizar no GitHub" }).getAttribute("href")).toBe(
      "/conectar/github/inicio",
    );
  });

  it("tells what the Leakd reads on a hosting platform, and never the app keys", () => {
    render(<ConnectPlatformScreen platform="Vercel" connectorId="vercel" />);

    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Conectar a Vercel");
    expect(screen.getByRole("link", { name: "Autorizar na Vercel" })).toBeTruthy();
    expect(screen.getByText("Ler as configurações dos projetos que você escolher")).toBeTruthy();
    expect(screen.getByText("Ler as variáveis e chaves do seu app")).toBeTruthy();
    expect(screen.queryByText("Guardar seu código depois da análise")).toBeNull();
  });

  it("shows what went wrong on the way back", () => {
    render(
      <ConnectPlatformScreen platform="GitHub" connectorId="github" errorMessage="Deu errado." />,
    );

    expect(screen.getByRole("alert").textContent).toBe("Deu errado.");
  });
});

describe("ConnectPlatformScreen with an account already linked", () => {
  it("leads straight to the projects of an account already linked", () => {
    render(
      <ConnectPlatformScreen
        platform="Vercel"
        connectorId="vercel"
        linkedAccounts={[{ connectionId: "conexao-1", accountLabel: "iFael's projects" }]}
      />,
    );

    expect(screen.getByText(/já ligada/).textContent).toBe("Conta iFael's projects já ligada");
    expect(screen.getByRole("link", { name: "Escolher o projeto" }).getAttribute("href")).toBe(
      "/conectar/projetos?conexao=conexao-1",
    );
    expect(screen.getByRole("link", { name: "Ligar outra conta na Vercel" })).toBeTruthy();
  });
});

describe("ConnectPlatformScreen for a platform not supported yet", () => {
  it("says when the Leakd does not connect to the platform yet", () => {
    render(<ConnectPlatformScreen platform="Netlify" connectorId={undefined} />);

    expect(screen.getByText(/O Leakd ainda não liga à Netlify/)).toBeTruthy();
    expect(screen.queryByRole("link", { name: /Autorizar/ })).toBeNull();
  });
});

describe("ProjectPicker search", () => {
  it("explains an empty search and disables submission", () => {
    render(
      <ProjectPicker
        connectionId="connection"
        projects={[{ id: "42", label: "ana/loja", domains: [] }]}
        apps={[{ id: "app", name: "Loja" }]}
      />,
    );
    const search = screen.getByRole("searchbox", { name: "Buscar projeto" });
    const button = screen.getByRole<HTMLButtonElement>("button", { name: "Ligar ao app" });
    fireEvent.change(search, { target: { value: "inexistente" } });
    expect(screen.getByRole("status").textContent).toContain("Nenhum projeto encontrado");
    expect(button.disabled).toBe(true);
    fireEvent.change(search, { target: { value: "loja" } });
    expect(screen.queryByRole("status")).toBeNull();
    expect(screen.getByRole("radio", { name: "ana/loja" })).toBeTruthy();
    expect(button.disabled).toBe(false);
  });
});
