// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ErrorScreen } from "./error-screen";
import { NotFoundScreen } from "./not-found-screen";

afterEach(cleanup);

describe("NotFoundScreen", () => {
  it("explains in Portuguese and links back home", () => {
    render(<NotFoundScreen />);

    expect(screen.getByRole("heading", { name: "Página não encontrada" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Voltar para o início" }).getAttribute("href")).toBe(
      "/",
    );
  });
});

describe("ErrorScreen", () => {
  it("lets the person try again", () => {
    const onRetry = vi.fn();
    render(<ErrorScreen onRetry={onRetry} />);

    fireEvent.click(screen.getByRole("button", { name: "Tentar de novo" }));

    expect(onRetry).toHaveBeenCalledOnce();
  });
});
