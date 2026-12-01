// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { SignInScreen } from "./sign-in-screen";

const { push } = vi.hoisted(() => ({ push: vi.fn() }));

vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

afterEach(() => {
  cleanup();
  push.mockReset();
});

describe("SignInScreen", () => {
  it("starts on sign in, without the name field", () => {
    render(<SignInScreen />);

    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Entrar no Leakd");
    expect(screen.queryByLabelText("Seu nome")).toBeNull();
  });

  it("goes to my apps after signing in", () => {
    render(<SignInScreen />);

    fireEvent.submit(screen.getByRole("button", { name: "Entrar" }));

    expect(push).toHaveBeenCalledWith("/meus-apps");
  });

  it("switches to sign up and goes to the welcome screen", () => {
    render(<SignInScreen />);

    fireEvent.click(screen.getByRole("button", { name: "Criar conta" }));
    expect(screen.getByLabelText("Seu nome")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Continuar com GitHub" }));

    expect(push).toHaveBeenCalledWith("/boas-vindas");
  });

  it("switches back to sign in", () => {
    render(<SignInScreen />);
    fireEvent.click(screen.getByRole("button", { name: "Criar conta" }));

    fireEvent.click(screen.getByRole("button", { name: "Entrar" }));

    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Entrar no Leakd");
  });
});
