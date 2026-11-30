// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ScreenPlaceholder } from "./screen-placeholder";

afterEach(cleanup);

describe("ScreenPlaceholder", () => {
  it("shows the screen title and what it will do", () => {
    render(<ScreenPlaceholder title="Meus apps" description="Todos os seus apps." />);

    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Meus apps");
    expect(screen.getByText("Todos os seus apps.")).toBeTruthy();
  });
});
