// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { WelcomeScreen } from "./welcome-screen";
import { WELCOME_STEPS } from "./welcome-steps";

vi.mock("./welcome-actions", () => ({ skipWelcome: vi.fn(), finishWelcome: vi.fn() }));

afterEach(cleanup);

function title(): string {
  return screen.getByRole("heading", { level: 1 }).textContent;
}

describe("WelcomeScreen", () => {
  it("starts on the first step, with a way to skip to where the person was going", () => {
    const { container } = render(<WelcomeScreen destination="/planos" />);

    expect(title()).toBe(WELCOME_STEPS[0]?.title);
    expect(screen.queryByRole("button", { name: "Voltar" })).toBeNull();
    expect(screen.getByRole("button", { name: "Pular" })).toBeTruthy();
    expect(container.querySelector<HTMLInputElement>('input[name="voltar"]')?.value).toBe(
      "/planos",
    );
  });

  it("walks forward and back through the steps", () => {
    render(<WelcomeScreen destination="/meus-apps" />);

    fireEvent.click(screen.getByRole("button", { name: "Próximo" }));
    expect(title()).toBe(WELCOME_STEPS[1]?.title);

    fireEvent.click(screen.getByRole("button", { name: "Voltar" }));
    expect(title()).toBe(WELCOME_STEPS[0]?.title);
  });

  it("ends with a button to check the first app", () => {
    render(<WelcomeScreen destination="/meus-apps" />);

    fireEvent.click(screen.getByRole("button", { name: "Próximo" }));
    fireEvent.click(screen.getByRole("button", { name: "Próximo" }));

    expect(screen.queryByRole("button", { name: "Próximo" })).toBeNull();
    expect(screen.getByRole("button", { name: "Verificar meu primeiro app" })).toBeTruthy();
  });
});
