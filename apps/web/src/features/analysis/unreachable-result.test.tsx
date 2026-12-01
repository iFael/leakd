// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { UNREACHABLE_EXAMPLE_ANALYSIS } from "./find-analysis";
import { UnreachableResult } from "./unreachable-result";

afterEach(cleanup);

describe("UnreachableResult", () => {
  it("explains why the app did not open and lets the person try again", () => {
    const onCheckAgain = vi.fn();
    render(
      <UnreachableResult analysis={UNREACHABLE_EXAMPLE_ANALYSIS} onCheckAgain={onCheckAgain} />,
    );

    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
      "Não conseguimos abrir portfolio.exemplo.com",
    );
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(screen.getByRole("link", { name: "Corrigir endereço" }).getAttribute("href")).toBe("/");

    fireEvent.click(screen.getByRole("button", { name: "Tentar de novo" }));
    expect(onCheckAgain).toHaveBeenCalledOnce();
  });
});
