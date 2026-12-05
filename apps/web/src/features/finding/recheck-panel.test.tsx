// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { startAnalysis } from "@/features/run-analysis/run-analysis-actions";
import { EXAMPLE_ANALYSIS } from "@/features/analysis/example-analysis";

import { RECHECK_DURATION_IN_MS, RecheckPanel } from "./recheck-panel";

vi.mock("@/features/run-analysis/run-analysis-actions", () => ({ startAnalysis: vi.fn() }));

beforeEach(() => {
  vi.clearAllMocks();
  vi.useFakeTimers();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

function checkAgainAndWait(): void {
  fireEvent.click(screen.getByRole("button", { name: "Simular novo teste" }));
  expect(screen.getByRole<HTMLButtonElement>("button", { name: "Testando…" }).disabled).toBe(true);
  act(() => {
    vi.advanceTimersByTime(RECHECK_DURATION_IN_MS);
  });
}

describe("Real recheck", () => {
  it("starts a real analysis and never claims a fix on a rejected start", async () => {
    vi.mocked(startAnalysis).mockResolvedValue({
      errorMessage: "Este app já está sendo verificado.",
    });
    render(
      <RecheckPanel
        appId="app-1"
        analysisId="real"
        fixedConfirmation="A chave não aparece mais."
      />,
    );
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Já arrumei, testar de novo" }));
      await Promise.resolve();
    });
    act(() => {
      vi.advanceTimersByTime(RECHECK_DURATION_IN_MS);
    });
    expect(startAnalysis).toHaveBeenCalledExactlyOnceWith("app-1");
    expect(screen.getByRole("alert").textContent).toBe("Este app já está sendo verificado.");
    expect(screen.queryByText("A chave não aparece mais.")).toBeNull();
    expect(screen.queryByText("Resolvido.")).toBeNull();
  });
});

describe("Example recheck", () => {
  it("shows the simulated result and leads to the next finding", () => {
    render(
      <RecheckPanel
        analysisId="exemplo"
        fixedConfirmation="A chave não aparece mais."
        nextFinding={EXAMPLE_ANALYSIS.findings[1]}
      />,
    );

    checkAgainAndWait();

    expect(screen.getByText("Resultado simulado.")).toBeTruthy();
    expect(screen.getByText("A chave não aparece mais.")).toBeTruthy();
    expect(startAnalysis).not.toHaveBeenCalled();
    expect(screen.getByRole("link", { name: "Próximo problema →" }).getAttribute("href")).toBe(
      "/analises/exemplo/chave-exposta",
    );
  });

  it("goes back to the result after the last finding", () => {
    render(<RecheckPanel analysisId="exemplo" fixedConfirmation="Resolvido." />);

    checkAgainAndWait();

    expect(screen.getByRole("link", { name: "Voltar ao resultado →" }).getAttribute("href")).toBe(
      "/analises/exemplo",
    );
  });
});
