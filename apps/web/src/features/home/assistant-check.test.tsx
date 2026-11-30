// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { AssistantCheck } from "./assistant-check";

afterEach(cleanup);

describe("AssistantCheck", () => {
  it("starts with Claude Code and its command", () => {
    render(<AssistantCheck />);

    expect(screen.getByRole("button", { name: "Claude Code" }).getAttribute("aria-pressed")).toBe(
      "true",
    );
    expect(screen.getByText("claude mcp add leakd https://mcp.leakd.com.br")).toBeTruthy();
  });

  it("shows a one-click button for assistants that have one", () => {
    render(<AssistantCheck />);

    fireEvent.click(screen.getByRole("button", { name: "Cursor" }));

    expect(screen.getByRole("button", { name: /Adicionar ao Cursor/ })).toBeTruthy();
    expect(screen.queryByRole("code")).toBeNull();
  });

  it("switches to the terminal instructions", () => {
    render(<AssistantCheck />);

    fireEvent.click(screen.getByRole("button", { name: "No terminal" }));

    expect(screen.getByText("$ npx leakd")).toBeTruthy();
    expect(screen.getByRole("link", { name: /Ver um exemplo do resultado/ })).toBeTruthy();
  });

  it("switches back to the assistants", () => {
    render(<AssistantCheck />);
    fireEvent.click(screen.getByRole("button", { name: "No terminal" }));

    fireEvent.click(screen.getByRole("button", { name: "No assistente de IA" }));

    expect(screen.getByRole("heading", { name: "Qual você usa?" })).toBeTruthy();
  });
});
