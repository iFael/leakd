// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { startAnalysis } from "@/features/run-analysis/run-analysis-actions";

import { AppActions, MONITORING_ERROR } from "./app-actions";
import type { AppSummary } from "./app-summary";
import { setAppMonitoring } from "./monitoring-actions";

vi.mock("./monitoring-actions", () => ({ setAppMonitoring: vi.fn() }));
vi.mock("@/features/run-analysis/run-analysis-actions", () => ({ startAnalysis: vi.fn() }));

afterEach(cleanup);

const PROVEN_APP: AppSummary = {
  id: "app-1",
  name: "loja.com.br",
  source: "link · loja.com.br",
  score: null,
  status: "idle",
  statusLabel: null,
  lastCheck: "nunca verificado",
  analysisId: null,
  isProven: true,
  isMonitored: false,
};

function monitoringSwitch(): HTMLElement {
  return screen.getByRole("switch", { name: "Vigiar toda semana" });
}

describe("AppActions", () => {
  it("asks for the proof before anything else", () => {
    render(<AppActions app={{ ...PROVEN_APP, isProven: false }} />);

    expect(screen.getByRole("link", { name: "Provar que é seu" }).getAttribute("href")).toBe(
      "/provar?app=app-1",
    );
    expect(screen.queryByRole("switch")).toBeNull();
  });

  it("starts the first analysis of a proven app", () => {
    vi.mocked(startAnalysis).mockResolvedValue({ errorMessage: "" });
    render(<AppActions app={PROVEN_APP} />);

    fireEvent.click(screen.getByRole("button", { name: "Começar a verificação" }));

    expect(startAnalysis).toHaveBeenCalledWith("app-1");
  });

  it("hides the start button once the app has an analysis", () => {
    render(<AppActions app={{ ...PROVEN_APP, analysisId: "a-1" }} />);

    expect(screen.queryByRole("button", { name: "Começar a verificação" })).toBeNull();
  });
});

describe("AppActions pending monitoring", () => {
  it("keeps the confirmed state and disables the switch until the server answers", async () => {
    let finish: (value: boolean) => void = () => {
      throw new Error("A resposta ainda não foi preparada.");
    };
    const response = new Promise<boolean>((resolve) => {
      finish = resolve;
    });
    vi.mocked(setAppMonitoring).mockReturnValue(response);
    render(<AppActions app={PROVEN_APP} />);
    fireEvent.click(monitoringSwitch());
    expect(monitoringSwitch().getAttribute("aria-checked")).toBe("false");
    expect(monitoringSwitch().hasAttribute("disabled")).toBe(true);
    await act(async () => {
      finish(true);
      await response;
    });
    expect(monitoringSwitch().getAttribute("aria-checked")).toBe("true");
    expect(monitoringSwitch().hasAttribute("disabled")).toBe(false);
  });
});

describe("AppActions monitoring", () => {
  it("turns the weekly monitoring on", async () => {
    vi.mocked(setAppMonitoring).mockResolvedValue(true);
    render(<AppActions app={PROVEN_APP} />);

    fireEvent.click(monitoringSwitch());

    await waitFor(() => {
      expect(monitoringSwitch().getAttribute("aria-checked")).toBe("true");
    });
    expect(setAppMonitoring).toHaveBeenCalledWith("app-1", true);
  });

  it("goes back and warns when it could not change", async () => {
    vi.mocked(setAppMonitoring).mockResolvedValue(false);
    render(<AppActions app={PROVEN_APP} />);

    fireEvent.click(monitoringSwitch());

    expect((await screen.findByRole("alert")).textContent).toBe(MONITORING_ERROR);
    expect(monitoringSwitch().getAttribute("aria-checked")).toBe("false");
  });
});
