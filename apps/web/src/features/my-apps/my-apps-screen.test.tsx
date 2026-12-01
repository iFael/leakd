// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { EXAMPLE_APPS } from "./example-apps";
import { MyAppsScreen } from "./my-apps-screen";

afterEach(cleanup);

describe("MyAppsScreen", () => {
  it("lists every app with its score and status", () => {
    render(<MyAppsScreen apps={EXAMPLE_APPS} />);

    expect(screen.getByText("4 apps · 1 precisa de atenção agora")).toBeTruthy();
    expect(screen.getAllByRole("listitem")).toHaveLength(4);
    expect(screen.getByRole("img", { name: "Nota 52 de 100" })).toBeTruthy();
    expect(screen.getByRole("img", { name: "Ainda sem nota" })).toBeTruthy();
    expect(screen.getByText("Não monitorado")).toBeTruthy();
  });

  it("links to a new check and to the plans", () => {
    render(<MyAppsScreen apps={EXAMPLE_APPS} />);

    expect(screen.getByText("Plano Inicial · Para conhecer o Leakd.")).toBeTruthy();
    expect(screen.getByRole("link", { name: "+ Verificar novo app" }).getAttribute("href")).toBe(
      "/",
    );
    expect(screen.getByRole("link", { name: "Ver planos" }).getAttribute("href")).toBe("/planos");
  });

  it("opens each example app in its own analysis", () => {
    render(<MyAppsScreen apps={EXAMPLE_APPS} />);

    expect(screen.getByRole("link", { name: /loja-da-ana/ }).getAttribute("href")).toBe(
      "/analises/loja-da-ana",
    );
    expect(screen.getByRole("link", { name: /portfolio/ }).getAttribute("href")).toBe(
      "/analises/fora-do-ar",
    );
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
