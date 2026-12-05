// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { startAnalysis } from "@/features/run-analysis/run-analysis-actions";

import type { AnalysisRecord } from "./analysis";
import { AnalysisScreen, REFRESH_INTERVAL_IN_MS } from "./analysis-screen";
import { EXAMPLE_ANALYSIS } from "./example-analysis";
import { UNREACHABLE_EXAMPLE_ANALYSIS } from "./find-analysis";
import { SCANNING_STEPS, STEP_DURATION_IN_MS } from "./scanning-progress";

const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));
vi.mock("@/features/run-analysis/run-analysis-actions", () => ({ startAnalysis: vi.fn() }));

beforeEach(() => {
  vi.useFakeTimers();
  vi.clearAllMocks();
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

const LIVE: AnalysisRecord = { ...EXAMPLE_ANALYSIS, appId: "app-1" };

describe("AnalysisScreen with an example", () => {
  it("shows the progress first and the result when it ends", () => {
    render(<AnalysisScreen analysis={EXAMPLE_ANALYSIS} />);
    expect(screen.getByRole("heading", { name: "Verificando seu app…" })).toBeTruthy();

    finishScanning();

    expect(screen.getByText(/Demonstração com dados fictícios/)).toBeTruthy();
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

describe("AnalysisScreen with a real analysis", () => {
  it("keeps asking the server while the analysis runs, without pretending it ended", () => {
    render(<AnalysisScreen analysis={{ ...LIVE, status: "scanning" }} />);
    finishScanning();
    act(() => {
      vi.advanceTimersByTime(REFRESH_INTERVAL_IN_MS);
    });

    expect(screen.getByRole("heading", { name: "Verificando seu app…" })).toBeTruthy();
    expect(refresh).toHaveBeenCalled();
    expect(screen.queryByRole("progressbar")).toBeNull();
    expect(screen.queryByText(SCANNING_STEPS[0])).toBeNull();
    expect(screen.getByRole("status").textContent).toContain("A análise está em andamento");
  });

  it("shows the result right away and starts a new analysis when asked", async () => {
    vi.mocked(startAnalysis).mockResolvedValue({
      errorMessage: "Este app já está sendo verificado.",
    });
    render(<AnalysisScreen analysis={LIVE} />);

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Verificar de novo" }));
      await Promise.resolve();
    });

    expect(startAnalysis).toHaveBeenCalledWith("app-1");
    expect(screen.getByRole("alert").textContent).toBe("Este app já está sendo verificado.");
    expect(refresh).not.toHaveBeenCalled();
  });

  it("says why the app did not open", () => {
    render(
      <AnalysisScreen
        analysis={{ ...UNREACHABLE_EXAMPLE_ANALYSIS, appId: "app-1", reason: "access-blocked" }}
      />,
    );

    expect(screen.getByText(/pediu login/)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Tentar de novo" })).toBeTruthy();
  });
});
