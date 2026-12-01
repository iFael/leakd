// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { PAYMENT_CONFIRMATION_IN_MS } from "./payment-step";
import { PlansScreen } from "./plans-screen";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

function choose(planName: string): void {
  fireEvent.click(screen.getByRole("button", { name: `Escolher ${planName}` }));
}

describe("PlansScreen", () => {
  it("shows the three plans, with the free one as the current plan", () => {
    render(<PlansScreen />);

    expect(screen.getAllByRole("article")).toHaveLength(3);
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Plano atual" }).disabled).toBe(
      true,
    );
    expect(screen.getByText("Mais usado")).toBeTruthy();
  });

  it("opens the payment of the chosen plan and goes back", () => {
    render(<PlansScreen />);

    choose("Freelancer");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Plano Freelancer");

    fireEvent.click(screen.getByRole("button", { name: "← Trocar plano" }));
    expect(screen.getAllByRole("article")).toHaveLength(3);
  });

  it("explains that card details stay with the payment company", () => {
    render(<PlansScreen />);
    choose("Negócio");

    fireEvent.click(screen.getByRole("button", { name: "Cartão" }));

    expect(screen.getByText(/nunca vê nem guarda o número do seu cartão/)).toBeTruthy();
    expect(screen.queryByRole("textbox")).toBeNull();
  });

  it("confirms the payment and leads to my apps", () => {
    vi.useFakeTimers();
    render(<PlansScreen />);
    choose("Negócio");
    fireEvent.click(screen.getByRole("button", { name: "Pix" }));

    fireEvent.click(screen.getByRole("button", { name: "Já paguei" }));
    expect(screen.getByRole("button", { name: "Aguardando…" })).toBeTruthy();
    act(() => {
      vi.advanceTimersByTime(PAYMENT_CONFIRMATION_IN_MS);
    });

    expect(screen.getByRole("link", { name: "Ir para Meus apps" }).getAttribute("href")).toBe(
      "/meus-apps",
    );
  });
});
