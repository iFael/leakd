// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { HomeScreen } from "./home-screen";

afterEach(cleanup);

describe("HomeScreen", () => {
  it("asks whether the app is safe", () => {
    render(<HomeScreen />);

    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Seu app está seguro?");
  });

  it("links to every screen while the real flow does not exist", () => {
    render(<HomeScreen />);

    const map = screen.getByRole("navigation", { name: "Todas as telas" });
    const links = within(map).getAllByRole("link");

    expect(links).toHaveLength(10);
    expect(links.map((link) => link.getAttribute("href"))).toContain(
      "/analises/exemplo/banco-aberto",
    );
  });
});
