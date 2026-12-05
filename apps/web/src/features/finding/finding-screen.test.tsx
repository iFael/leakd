// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { EXAMPLE_ANALYSIS } from "@/features/analysis/example-analysis";

import { FindingScreen } from "./finding-screen";
import { locateFinding } from "./locate-finding";

vi.mock("@/features/run-analysis/run-analysis-actions", () => ({ startAnalysis: vi.fn() }));

afterEach(cleanup);

function renderFinding(findingId: string): void {
  const located = locateFinding(EXAMPLE_ANALYSIS, findingId);
  if (!located) {
    throw new Error(`The example analysis should have the finding ${findingId}.`);
  }
  render(<FindingScreen analysisId={EXAMPLE_ANALYSIS.id} located={located} />);
}

describe("FindingScreen", () => {
  it("explains the finding and where it sits in the list", () => {
    renderFinding("chave-exposta");

    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
      "Uma chave secreta do seu sistema aparece no código do site",
    );
    expect(screen.getByText("· problema 2 de 3 · visto de fora, na página do app")).toBeTruthy();
    expect(screen.getByText("Grave")).toBeTruthy();
  });

  it("renders the two finding controls without duplicate React keys", () => {
    const errors = vi.spyOn(console, "error");
    try {
      renderFinding("chave-exposta");
      expect(
        errors.mock.calls.some(
          ([message]) => typeof message === "string" && message.includes("same key"),
        ),
      ).toBe(false);
    } finally {
      errors.mockRestore();
    }
  });

  it("links back to the result", () => {
    renderFinding("banco-aberto");

    expect(screen.getByRole("link", { name: "← Voltar ao resultado" }).getAttribute("href")).toBe(
      "/analises/exemplo",
    );
  });
});
