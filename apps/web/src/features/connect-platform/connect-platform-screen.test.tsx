// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ConnectPlatformScreen } from "./connect-platform-screen";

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

  it("says when the Leakd does not connect to the platform yet", () => {
    render(<ConnectPlatformScreen platform="Netlify" connectorId={undefined} />);

    expect(screen.getByText(/O Leakd ainda não liga ao Netlify/)).toBeTruthy();
    expect(screen.queryByRole("link", { name: /Autorizar/ })).toBeNull();
  });
});
