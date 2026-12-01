// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { MyAppsScreen } from "./my-apps-screen";

afterEach(cleanup);

describe("MyAppsScreen", () => {
  it("lists every app with its score and status", () => {
    render(<MyAppsScreen />);

    expect(screen.getByText("4 apps · 1 precisa de atenção agora")).toBeTruthy();
    expect(screen.getAllByRole("listitem")).toHaveLength(4);
    expect(screen.getByRole("img", { name: "Nota 52 de 100" })).toBeTruthy();
    expect(screen.getByRole("img", { name: "Ainda sem nota" })).toBeTruthy();
    expect(screen.getByText("Não monitorado")).toBeTruthy();
  });

  it("links to a new check and to the plans", () => {
    render(<MyAppsScreen />);

    expect(screen.getByRole("link", { name: "+ Verificar novo app" }).getAttribute("href")).toBe(
      "/",
    );
    expect(screen.getByRole("link", { name: "Ver planos" }).getAttribute("href")).toBe("/planos");
  });
});
