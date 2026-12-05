// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { HomeScreen } from "./home-screen";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock("@/features/prove-ownership/prove-ownership-actions", () => ({
  startOwnershipProof: vi.fn(() => Promise.resolve({})),
}));

afterEach(cleanup);

describe("HomeScreen", () => {
  it("asks whether the app is safe", () => {
    render(<HomeScreen availablePlatforms={[]} />);

    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Seu app está seguro?");
  });

  it("starts on the link path", () => {
    render(<HomeScreen availablePlatforms={[]} />);

    expect(screen.getByRole<HTMLInputElement>("radio", { name: /Colar o link/ }).checked).toBe(
      true,
    );
    expect(screen.getByLabelText("Endereço do seu app")).toBeTruthy();
  });

  it("shows the platforms when that path is picked", () => {
    render(<HomeScreen availablePlatforms={[]} />);

    fireEvent.click(screen.getByRole("radio", { name: /Conectar onde está o código/ }));

    expect(screen.getByRole("heading", { name: "Onde está o seu app?" })).toBeTruthy();
  });

  it("shows the assistant setup when that path is picked", () => {
    render(<HomeScreen availablePlatforms={[]} />);

    fireEvent.click(screen.getByRole("radio", { name: /No seu assistente de IA/ }));

    expect(
      screen.getByRole("heading", { name: /Assistentes de IA e terminal — em breve/ }),
    ).toBeTruthy();
  });
});
