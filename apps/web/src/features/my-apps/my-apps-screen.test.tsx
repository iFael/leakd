// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { EXAMPLE_SUMMARIES } from "./example-summaries.test-helper";
import { MyAppsScreen, MyAppsUnavailable } from "./my-apps-screen";

vi.mock("./monitoring-actions", () => ({ setAppMonitoring: vi.fn() }));
vi.mock("@/features/run-analysis/run-analysis-actions", () => ({ startAnalysis: vi.fn() }));

afterEach(cleanup);

describe("MyAppsScreen", () => {
  it("lists every app with its score and status", () => {
    render(<MyAppsScreen apps={EXAMPLE_SUMMARIES} />);

    expect(screen.getByText("3 apps · 3 precisam de atenção agora")).toBeTruthy();
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(screen.getByRole("img", { name: "Nota 52 de 100" })).toBeTruthy();
    expect(screen.getByRole("img", { name: "Ainda sem nota" })).toBeTruthy();
    expect(screen.getByText("nunca verificado")).toBeTruthy();
    expect(screen.getAllByText("meuapp.com.br")).toHaveLength(1);
    expect(screen.getByText("Site · Código (GitHub) · Hospedagem (Vercel)")).toBeTruthy();
  });
});

describe("MyAppsScreen status", () => {
  it("names the status by what really happened", () => {
    const [, , neverChecked] = EXAMPLE_SUMMARIES;
    if (neverChecked === undefined) throw new Error("Falta o exemplo.");
    render(<MyAppsScreen apps={[{ ...neverChecked, statusLabel: "Não abriu" }]} />);

    expect(screen.getByText("Não abriu")).toBeTruthy();
    expect(screen.queryByText("Não monitorado")).toBeNull();
  });

  it("links to a new check without commercial links", () => {
    render(<MyAppsScreen apps={EXAMPLE_SUMMARIES} />);

    expect(screen.getByText("O Leakd é gratuito nesta fase.")).toBeTruthy();
    expect(screen.getByRole("link", { name: "+ Verificar novo app" }).getAttribute("href")).toBe(
      "/",
    );
    expect(screen.queryByRole("link", { name: "Ver planos" })).toBeNull();
  });

  it("opens the latest analysis, and only when there is one", () => {
    render(<MyAppsScreen apps={EXAMPLE_SUMMARIES} />);

    expect(screen.getByRole("link", { name: /meuapp/ }).getAttribute("href")).toBe(
      "/analises/analise-meuapp",
    );
    expect(screen.queryByRole("link", { name: /portfolio/ })).toBeNull();
  });

  it("invites the person to check the first app when there is none", () => {
    render(<MyAppsScreen apps={[]} />);

    expect(screen.queryByRole("list")).toBeNull();
    expect(screen.queryByRole("link", { name: "+ Verificar novo app" })).toBeNull();
    expect(screen.getByText("Nenhum app por aqui ainda.")).toBeTruthy();
    expect(
      screen.getByRole("link", { name: "Verificar meu primeiro app" }).getAttribute("href"),
    ).toBe("/");
  });
});

describe("MyAppsUnavailable", () => {
  it("warns that the apps could not be loaded", () => {
    render(<MyAppsUnavailable />);

    expect(screen.getByRole("alert").textContent).toContain("Não conseguimos carregar");
  });
});
