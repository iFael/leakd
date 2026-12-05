// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { Analysis } from "./analysis";
import { AnalysisResult } from "./analysis-result";
import { EXAMPLE_ANALYSIS } from "./example-analysis";
import { SECURE_EXAMPLE_ANALYSIS } from "./example-secure-analysis";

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
    expect(screen.getByText("Críticos: 0 · Graves: 2 · Médios: 1 · Baixos: 0")).toBeTruthy();
  });

  it("links every finding to its fix, most serious first", () => {
    render(<AnalysisResult analysis={EXAMPLE_ANALYSIS} onCheckAgain={vi.fn()} />);

    const firstAction = screen.getByRole("link", { name: "Começar pelo primeiro" });
    expect(
      firstAction.compareDocumentPosition(findingLinks()[0] ?? firstAction) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).not.toBe(0);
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
});

describe("AnalysisResult without serious problems", () => {
  it("calms the person down when nothing was found", () => {
    const cleanAnalysis: Analysis = { ...EXAMPLE_ANALYSIS, findings: [] };
    render(<AnalysisResult analysis={cleanAnalysis} onCheckAgain={vi.fn()} />);

    expect(screen.getByText("Nenhum problema grave em meuapp.com.br.")).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Começar pelo primeiro" })).toBeNull();
  });

  it("treats light problems as all clear and still lists them", () => {
    render(<AnalysisResult analysis={SECURE_EXAMPLE_ANALYSIS} onCheckAgain={vi.fn()} />);

    expect(screen.getByRole("img", { name: "Nota 96 de 100" })).toBeTruthy();
    expect(screen.getByText("Nenhum problema grave em loja-da-ana.com.br.")).toBeTruthy();
    expect(findingLinks()).toHaveLength(2);
    expect(screen.queryByRole("button", { name: /Pegar o selo/ })).toBeNull();
    expect(screen.getByRole("link", { name: "Começar pelo primeiro" })).toBeTruthy();
  });
});

describe("AnalysisResult incomplete", () => {
  it("never announces all clear if checks remain inconclusive", () => {
    render(
      <AnalysisResult
        analysis={{ ...SECURE_EXAMPLE_ANALYSIS, inconclusiveChecks: ["Banco de dados"] }}
        onCheckAgain={vi.fn()}
      />,
    );
    expect(screen.getByText("Verificação incompleta")).toBeTruthy();
    expect(screen.queryByText(/Nenhum problema grave/)).toBeNull();
    expect(
      screen.getByText("Isso não conta como aprovado. Verifique de novo mais tarde."),
    ).toBeTruthy();
  });
});

describe("AnalysisResult with many light problems", () => {
  it("never calls a low score all clear", () => {
    const [lightFinding] = SECURE_EXAMPLE_ANALYSIS.findings;
    if (lightFinding === undefined) throw new Error("Falta o exemplo.");
    // Como no teste de verdade: cinco problemas médios e dois leves, nenhum grave.
    const findings = Array.from({ length: 7 }, (_, index) => ({
      ...lightFinding,
      id: `problema-${String(index)}`,
      severity: index < 5 ? ("medium" as const) : ("low" as const),
    }));
    render(
      <AnalysisResult analysis={{ ...SECURE_EXAMPLE_ANALYSIS, findings }} onCheckAgain={vi.fn()} />,
    );

    expect(screen.getByText("Precisa de atenção")).toBeTruthy();
    expect(screen.queryByText(/Nenhum problema grave/)).toBeNull();
    expect(screen.getByText("Encontramos 7 problemas.")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Começar pelo primeiro" })).toBeTruthy();
  });
});
