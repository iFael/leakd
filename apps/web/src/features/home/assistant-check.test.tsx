// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { AssistantCheck } from "./assistant-check";

afterEach(cleanup);

describe("AssistantCheck", () => {
  it("identifies the future integrations and offers only a fictitious example", () => {
    render(<AssistantCheck />);
    expect(screen.getByRole("heading", { name: /em breve/ })).toBeTruthy();
    expect(screen.queryByRole("code")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
    expect(
      screen.getByRole("link", { name: /Ver demonstração fictícia/ }).getAttribute("href"),
    ).toBe("/assistente");
  });
});
