// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { OWNERSHIP_CHECK_DURATION_IN_MS } from "./ownership-check";
import { EXAMPLE_VERIFICATION_CODE } from "./ownership-methods";
import { ProveOwnershipScreen } from "./prove-ownership-screen";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("ProveOwnershipScreen", () => {
  it("shows the app address and starts with the meta tag", () => {
    render(<ProveOwnershipScreen appAddress="https://meuapp.com.br" />);

    expect(screen.getByText("meuapp.com.br")).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "Código no site" }).getAttribute("aria-pressed"),
    ).toBe("true");
    expect(screen.getByText(/<meta name="leakd-verificacao"/)).toBeTruthy();
  });

  it("switches to the domain record", () => {
    render(<ProveOwnershipScreen appAddress="https://meuapp.com.br" />);

    fireEvent.click(screen.getByRole("button", { name: "Registro no domínio" }));

    expect(screen.getByText(`leakd-verificacao=${EXAMPLE_VERIFICATION_CODE}`)).toBeTruthy();
  });

  it("checks the proof and then lets the analysis start", () => {
    vi.useFakeTimers();
    render(<ProveOwnershipScreen appAddress="https://meuapp.com.br" />);

    fireEvent.click(screen.getByRole("button", { name: "Já coloquei, conferir" }));
    expect(screen.getByText("Procurando o código no seu app…")).toBeTruthy();
    act(() => {
      vi.advanceTimersByTime(OWNERSHIP_CHECK_DURATION_IN_MS);
    });

    expect(screen.getByRole("link", { name: "Começar a verificação" }).getAttribute("href")).toBe(
      "/analises/exemplo",
    );
  });
});
