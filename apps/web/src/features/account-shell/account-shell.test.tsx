// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { AccountShell } from "./account-shell";

afterEach(cleanup);

describe("AccountShell", () => {
  it("shows the logo and the screen content, without the menu", () => {
    render(<AccountShell>Entrar</AccountShell>);

    expect(screen.getByRole("banner").textContent).toContain("leakd");
    expect(screen.getByRole("main").textContent).toBe("Entrar");
    expect(screen.queryByRole("navigation")).toBeNull();
  });
});
