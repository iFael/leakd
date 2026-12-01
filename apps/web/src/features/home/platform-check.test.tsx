// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { PlatformCheck } from "./platform-check";
import { FEATURED_PLATFORMS, OTHER_PLATFORMS } from "@/shared/platforms/platforms";

afterEach(cleanup);

function platformNames(): string[] {
  return screen.getAllByRole("link").map((link) => link.textContent.slice(1));
}

describe("PlatformCheck", () => {
  it("shows the featured platforms, each leading to the connect screen", () => {
    render(<PlatformCheck />);

    expect(platformNames()).toEqual([...FEATURED_PLATFORMS]);
    expect(screen.getAllByRole("link")[0]?.getAttribute("href")).toBe(
      "/conectar?plataforma=GitHub",
    );
  });

  it("shows every platform and a search when asked", () => {
    render(<PlatformCheck />);

    fireEvent.click(screen.getByRole("button", { name: "Ver outras plataformas" }));

    expect(platformNames()).toHaveLength(FEATURED_PLATFORMS.length + OTHER_PLATFORMS.length);
    fireEvent.change(screen.getByLabelText("Buscar plataforma"), { target: { value: "fly" } });
    expect(platformNames()).toEqual(["Fly.io"]);
  });

  it("says when the search finds nothing", () => {
    render(<PlatformCheck />);
    fireEvent.click(screen.getByRole("button", { name: "Ver outras plataformas" }));

    fireEvent.change(screen.getByLabelText("Buscar plataforma"), { target: { value: "xyz" } });

    expect(screen.getByText("Nenhuma plataforma encontrada com esse nome.")).toBeTruthy();
  });

  it("goes back to the short list", () => {
    render(<PlatformCheck />);
    fireEvent.click(screen.getByRole("button", { name: "Ver outras plataformas" }));

    fireEvent.click(screen.getByRole("button", { name: "Mostrar menos" }));

    expect(platformNames()).toEqual([...FEATURED_PLATFORMS]);
  });
});
