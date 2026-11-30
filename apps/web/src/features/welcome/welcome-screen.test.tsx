// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { WelcomeScreen } from "./welcome-screen";
import { WELCOME_STEPS } from "./welcome-steps";

afterEach(cleanup);

function title(): string {
  return screen.getByRole("heading", { level: 1 }).textContent;
}

describe("WelcomeScreen", () => {
  it("starts on the first step, without a back button", () => {
    render(<WelcomeScreen />);

    expect(title()).toBe(WELCOME_STEPS[0]?.title);
    expect(screen.queryByRole("button", { name: "Voltar" })).toBeNull();
    expect(screen.getByRole("link", { name: "Pular" }).getAttribute("href")).toBe("/");
  });

  it("walks forward and back through the steps", () => {
    render(<WelcomeScreen />);

    fireEvent.click(screen.getByRole("button", { name: "Próximo" }));
    expect(title()).toBe(WELCOME_STEPS[1]?.title);

    fireEvent.click(screen.getByRole("button", { name: "Voltar" }));
    expect(title()).toBe(WELCOME_STEPS[0]?.title);
  });

  it("ends with a link to check the first app", () => {
    render(<WelcomeScreen />);

    fireEvent.click(screen.getByRole("button", { name: "Próximo" }));
    fireEvent.click(screen.getByRole("button", { name: "Próximo" }));

    expect(screen.queryByRole("button", { name: "Próximo" })).toBeNull();
    expect(
      screen.getByRole("link", { name: "Verificar meu primeiro app" }).getAttribute("href"),
    ).toBe("/");
  });
});
