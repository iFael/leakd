// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AUTHORIZATION_DURATION_IN_MS, ConnectPlatformScreen } from "./connect-platform-screen";

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

function authorize(): void {
  fireEvent.click(screen.getByRole("button", { name: "Autorizar no Vercel" }));
  expect(screen.getByRole("button", { name: "Abrindo o Vercel…" })).toBeTruthy();
  act(() => {
    vi.advanceTimersByTime(AUTHORIZATION_DURATION_IN_MS);
  });
}

describe("ConnectPlatformScreen", () => {
  it("explains what the Leakd can and cannot do", () => {
    render(<ConnectPlatformScreen platform="Vercel" />);

    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Conectar o Vercel");
    expect(screen.getByText("Alterar, apagar ou publicar nada")).toBeTruthy();
  });

  it("lists the projects after authorizing and checks the chosen one", () => {
    render(<ConnectPlatformScreen platform="Vercel" />);
    authorize();

    fireEvent.click(screen.getByRole("radio", { name: /loja-da-ana/ }));

    expect(screen.getByRole("link", { name: "Verificar loja-da-ana" }).getAttribute("href")).toBe(
      "/analises/exemplo",
    );
  });

  it("searches the projects", () => {
    render(<ConnectPlatformScreen platform="Vercel" />);
    authorize();

    fireEvent.change(screen.getByLabelText("Buscar projeto"), { target: { value: " AGENDA " } });

    expect(screen.getAllByRole("radio")).toHaveLength(1);
  });
});
