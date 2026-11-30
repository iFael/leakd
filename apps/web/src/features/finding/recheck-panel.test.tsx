// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { EXAMPLE_ANALYSIS } from "@/features/analysis/example-analysis";

import { RECHECK_DURATION_IN_MS, RecheckPanel } from "./recheck-panel";

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

function checkAgainAndWait(): void {
  fireEvent.click(screen.getByRole("button", { name: "Já arrumei, testar de novo" }));
  expect(screen.getByRole<HTMLButtonElement>("button", { name: "Testando…" }).disabled).toBe(true);
  act(() => {
    vi.advanceTimersByTime(RECHECK_DURATION_IN_MS);
  });
}

describe("RecheckPanel", () => {
  it("confirms the fix and leads to the next finding", () => {
    render(
      <RecheckPanel
        analysisId="exemplo"
        fixedConfirmation="A chave não aparece mais."
        nextFinding={EXAMPLE_ANALYSIS.findings[1]}
      />,
    );

    checkAgainAndWait();

    expect(screen.getByText("A chave não aparece mais.")).toBeTruthy();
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
