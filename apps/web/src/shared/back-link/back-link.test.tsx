// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { BackLink } from "./back-link";

afterEach(cleanup);

describe("BackLink", () => {
  it("goes back with the default label", () => {
    render(<BackLink href="/" />);
    expect(screen.getByRole("link", { name: "← Voltar" }).getAttribute("href")).toBe("/");
  });

  it("accepts a more specific label", () => {
    render(<BackLink href="/analises/exemplo" label="Voltar ao resultado" />);
    expect(screen.getByRole("link", { name: "← Voltar ao resultado" })).toBeTruthy();
  });
});
