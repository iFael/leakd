// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { PlatformCheck } from "./platform-check";

afterEach(cleanup);

describe("PlatformCheck", () => {
  it("only links configured connectors and identifies their categories", () => {
    render(<PlatformCheck availablePlatforms={["GitHub", "Supabase"]} />);
    expect(screen.getAllByRole("link")).toHaveLength(2);
    expect(screen.getByRole("link", { name: /GitHub/ }).getAttribute("href")).toBe(
      "/conectar?plataforma=GitHub",
    );
    expect(screen.getByText("Banco de dados")).toBeTruthy();
    expect(screen.queryByRole("link", { name: /GitLab|Vercel/ })).toBeNull();
    expect(screen.getByText("Plataformas ainda indisponíveis")).toBeTruthy();
  });

  it("filters available connectors and explains empty results", () => {
    render(<PlatformCheck availablePlatforms={["GitHub", "Vercel"]} />);
    fireEvent.change(screen.getByLabelText("Buscar plataforma"), { target: { value: "vercel" } });
    expect(screen.getAllByRole("link")).toHaveLength(1);
    fireEvent.change(screen.getByLabelText("Buscar plataforma"), { target: { value: "xyz" } });
    expect(screen.getByRole("status").textContent).toContain("Nenhuma plataforma disponível");
    expect(screen.queryByRole("link")).toBeNull();
  });

  it("never offers an authorization link if none is configured", () => {
    render(<PlatformCheck availablePlatforms={[]} />);
    expect(screen.getByRole("status")).toBeTruthy();
    expect(screen.queryByRole("link")).toBeNull();
  });
});
