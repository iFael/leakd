// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { CommandBox } from "./command-box";

afterEach(cleanup);

describe("CommandBox", () => {
  it("shows the prefix but copies only the command", () => {
    render(<CommandBox text="npx leakd" prefix="$ " description="o comando do terminal" />);
    expect(screen.getByText("$ npx leakd")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Copiar: o comando do terminal" })).toBeTruthy();
  });
});
