// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AnalysisScreen } from "./analysis-screen";
import { EXAMPLE_ANALYSIS } from "./example-analysis";
import { UNREACHABLE_EXAMPLE_ANALYSIS } from "./find-analysis";
import { SCANNING_STEPS, STEP_DURATION_IN_MS } from "./scanning-progress";

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

function finishScanning(): void {
  SCANNING_STEPS.forEach(() => {
    act(() => {
      vi.advanceTimersByTime(STEP_DURATION_IN_MS);
    });
  });
}

describe("AnalysisScreen", () => {
  it("shows the progress first and the result when it ends", () => {
    render(<AnalysisScreen analysis={EXAMPLE_ANALYSIS} />);
    expect(screen.getByRole("heading", { name: "Verificando seu app…" })).toBeTruthy();

    finishScanning();

    expect(screen.getByRole("heading", { name: "Resultado da análise" })).toBeTruthy();
  });

  it("starts over when asked to check again", () => {
    render(<AnalysisScreen analysis={EXAMPLE_ANALYSIS} />);
    finishScanning();

    fireEvent.click(screen.getByRole("button", { name: "Verificar de novo" }));

    expect(screen.getByRole("heading", { name: "Verificando seu app…" })).toBeTruthy();
  });

  it("explains when the app could not be opened", () => {
    render(<AnalysisScreen analysis={UNREACHABLE_EXAMPLE_ANALYSIS} />);
    finishScanning();

    expect(
      screen.getByRole("heading", { name: "Não conseguimos abrir portfolio.exemplo.com" }),
    ).toBeTruthy();
  });
});
