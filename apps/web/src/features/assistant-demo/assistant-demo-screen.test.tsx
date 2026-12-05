// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { AssistantDemoScreen } from "./assistant-demo-screen";

afterEach(cleanup);

describe("AssistantDemoScreen", () => {
  it("shows the chat and the terminal examples with the example score", () => {
    render(<AssistantDemoScreen />);

    expect(screen.getByRole("heading", { name: "No assistente de IA" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "No terminal" })).toBeTruthy();
    expect(screen.getByText("52 de 100")).toBeTruthy();
    expect(screen.getByText(/Demonstração fictícia de recursos planejados/)).toBeTruthy();
    expect(screen.queryByText(/npx leakd/)).toBeNull();
  });
});
