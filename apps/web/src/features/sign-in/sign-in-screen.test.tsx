// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { sendSignInLink } from "./sign-in-actions";
import { SignInScreen } from "./sign-in-screen";
import type { SignInState } from "./sign-in-state";

vi.mock("./sign-in-actions", () => ({
  sendSignInLink: vi.fn(),
  signInWithProvider: vi.fn(),
}));

const sendSignInLinkMock = vi.mocked(sendSignInLink);

afterEach(() => {
  cleanup();
  sendSignInLinkMock.mockReset();
});

function answer(state: SignInState): void {
  sendSignInLinkMock.mockResolvedValue(state);
}

async function submitEmail(email: string): Promise<void> {
  fireEvent.change(screen.getByLabelText("E-mail"), { target: { value: email } });
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    await Promise.resolve();
  });
}

describe("SignInScreen", () => {
  it("has no separate sign-up: the account is created on the first access", () => {
    render(<SignInScreen />);

    expect(screen.queryByRole("button", { name: "Criar conta" })).toBeNull();
  });

  it("starts on sign in, asking only for the e-mail", () => {
    render(<SignInScreen />);

    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Entrar no Leakd");
    expect(screen.queryByLabelText(/senha/i)).toBeNull();
  });

  it("offers GitHub and Google", () => {
    render(<SignInScreen />);

    expect(screen.getByRole("button", { name: "GitHub" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Google" })).toBeTruthy();
  });
});

describe("SignInScreen sending the link", () => {
  it("asks to check the e-mail after sending the link", async () => {
    answer({ step: "checkEmail", email: "voce@exemplo.com" });
    render(<SignInScreen />);

    await submitEmail("voce@exemplo.com");

    expect(await screen.findByRole("heading", { name: "Confira seu e-mail" })).toBeTruthy();
    expect(screen.getByText("voce@exemplo.com")).toBeTruthy();
  });

  it("shows the problem when the link could not be sent", async () => {
    answer({ step: "askEmail", errorMessage: "Muitas tentativas seguidas." });
    render(<SignInScreen />);

    await submitEmail("voce@exemplo.com");

    expect((await screen.findByRole("alert")).textContent).toBe("Muitas tentativas seguidas.");
  });

  it("keeps the typed e-mail in the field after a problem", async () => {
    answer({ step: "askEmail", errorMessage: "Espere um minuto.", email: "voce@exemplo.com" });
    render(<SignInScreen />);

    await submitEmail("voce@exemplo.com");

    await screen.findByRole("alert");
    expect(screen.getByLabelText<HTMLInputElement>("E-mail").value).toBe("voce@exemplo.com");
  });

  it("goes back to the e-mail field to use another address", async () => {
    answer({ step: "checkEmail", email: "voce@exemplo.com" });
    render(<SignInScreen />);
    await submitEmail("voce@exemplo.com");

    fireEvent.click(await screen.findByRole("button", { name: "Usar outro e-mail" }));

    expect(screen.getByLabelText("E-mail")).toBeTruthy();
  });

  it("carries the screen the person wanted to open", () => {
    const { container } = render(<SignInScreen requestedPath="/planos" />);

    const hiddenFields = container.querySelectorAll<HTMLInputElement>('input[name="voltar"]');

    expect([...hiddenFields].every((field) => field.value === "/planos")).toBe(true);
    expect(hiddenFields.length).toBe(3);
  });
});

describe("SignInScreen notice", () => {
  it("shows a notice on top when there is one", () => {
    render(<SignInScreen notice="Sua conta e todos os seus dados foram excluídos." />);

    expect(screen.getByRole("status").textContent).toBe(
      "Sua conta e todos os seus dados foram excluídos.",
    );
  });
});
