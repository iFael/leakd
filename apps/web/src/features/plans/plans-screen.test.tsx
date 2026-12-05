// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { PlansScreen } from "./plans-screen";

afterEach(cleanup);

describe("PlansScreen", () => {
  it("keeps the old route free of simulated payments", () => {
    render(<PlansScreen />);
    expect(screen.getByRole("heading", { name: "O Leakd é gratuito" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: /Escolher|Já paguei|Pix|Cartão/ })).toBeNull();
    expect(screen.getByRole("link", { name: "Ir para Meus apps" }).getAttribute("href")).toBe(
      "/meus-apps",
    );
  });
});
