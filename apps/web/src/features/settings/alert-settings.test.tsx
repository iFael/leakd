// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { saveAlert } from "./alert-actions";
import { ALERT_SAVE_ERROR } from "./alert-options";
import { AlertSettings } from "./alert-settings";

vi.mock("./alert-actions", () => ({ saveAlert: vi.fn() }));

afterEach(cleanup);

const ALERTS = { newProblemEmail: true, weeklySummary: false };

function weeklySwitch(): HTMLElement {
  return screen.getByRole("switch", { name: "Resumo semanal" });
}

describe("AlertSettings", () => {
  it("saves an alert as soon as it is turned on", async () => {
    vi.mocked(saveAlert).mockResolvedValue(true);
    render(<AlertSettings alerts={ALERTS} />);

    fireEvent.click(weeklySwitch());

    await waitFor(() => {
      expect(weeklySwitch().getAttribute("aria-checked")).toBe("true");
    });
    expect(saveAlert).toHaveBeenCalledWith("weeklySummary", true);
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("goes back and warns when the choice could not be saved", async () => {
    vi.mocked(saveAlert).mockResolvedValue(false);
    render(<AlertSettings alerts={ALERTS} />);

    fireEvent.click(weeklySwitch());

    expect((await screen.findByRole("alert")).textContent).toBe(ALERT_SAVE_ERROR);
    // A chave volta quando a tentativa de salvar termina, logo depois do aviso aparecer.
    await waitFor(() => {
      expect(weeklySwitch().getAttribute("aria-checked")).toBe("false");
    });
  });
});
