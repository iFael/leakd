// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { SegmentedControl } from "./segmented-control";

afterEach(cleanup);

const OPTIONS = [
  { id: "chat", label: "No chat" },
  { id: "terminal", label: "No terminal" },
] as const;

describe("SegmentedControl", () => {
  it("marks only the selected option", () => {
    render(
      <SegmentedControl label="Onde" options={OPTIONS} selectedId="chat" onSelect={vi.fn()} />,
    );
    expect(screen.getByRole("group", { name: "Onde" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "No chat" }).getAttribute("aria-pressed")).toBe(
      "true",
    );
    expect(screen.getByRole("button", { name: "No terminal" }).getAttribute("aria-pressed")).toBe(
      "false",
    );
  });

  it("tells which option was chosen", () => {
    const handleSelect = vi.fn();
    render(
      <SegmentedControl label="Onde" options={OPTIONS} selectedId="chat" onSelect={handleSelect} />,
    );
    fireEvent.click(screen.getByRole("button", { name: "No terminal" }));
    expect(handleSelect).toHaveBeenCalledWith("terminal");
  });
});
