// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { Analysis } from "./analysis";
import { AnalysisResult } from "./analysis-result";
import { EXAMPLE_ANALYSIS } from "./example-analysis";

afterEach(cleanup);

function findingLinks(): HTMLElement[] {
  const [findingList] = screen.getAllByRole("list");
  if (!findingList) {
    throw new Error("The finding list should be on the screen.");
  }
  return within(findingList).getAllByRole("link");
}

describe("AnalysisResult", () => {
  it("shows the score and its verdict", () => {
    render(<AnalysisResult analysis={EXAMPLE_ANALYSIS} onCheckAgain={vi.fn()} />);

    expect(screen.getByRole("img", { name: "Nota 52 de 100" })).toBeTruthy();
    expect(screen.getByText("Precisa de atenção")).toBeTruthy();
    expect(screen.getByText("Encontramos 3 problemas.")).toBeTruthy();
  });

  it("links every finding to its fix, most serious first", () => {
    render(<AnalysisResult analysis={EXAMPLE_ANALYSIS} onCheckAgain={vi.fn()} />);

    expect(findingLinks().map((link) => link.getAttribute("href"))).toEqual([
      "/analises/exemplo/banco-aberto",
      "/analises/exemplo/chave-exposta",
      "/analises/exemplo/admin-sem-login",
    ]);
    expect(screen.getByRole("link", { name: "Começar pelo primeiro" }).getAttribute("href")).toBe(
      "/analises/exemplo/banco-aberto",
    );
  });

  it("asks to check again", () => {
    const onCheckAgain = vi.fn();
    render(<AnalysisResult analysis={EXAMPLE_ANALYSIS} onCheckAgain={onCheckAgain} />);

    fireEvent.click(screen.getByRole("button", { name: "Verificar de novo" }));

    expect(onCheckAgain).toHaveBeenCalledTimes(1);
  });

  it("hides the first-finding shortcut when nothing was found", () => {
    const cleanAnalysis: Analysis = { ...EXAMPLE_ANALYSIS, findings: [] };
    render(<AnalysisResult analysis={cleanAnalysis} onCheckAgain={vi.fn()} />);

    expect(screen.getByText("Não encontramos nenhum problema.")).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Começar pelo primeiro" })).toBeNull();
  });
});
