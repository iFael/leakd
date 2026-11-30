// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import type { FixGuide } from "@/features/analysis/analysis";

import { FixInstructions } from "./fix-instructions";

afterEach(cleanup);

const GUIDE: FixGuide = {
  explanation: "Explicação",
  aiInstruction: "Proteja a tabela de pedidos.",
  manualIntroduction: "Rode no editor de SQL:",
  manualCode: "alter table pedidos enable row level security;",
  fixedConfirmation: "Os pedidos não aparecem mais.",
};

describe("FixInstructions", () => {
  it("shows the instruction for the AI with a copy button", () => {
    render(<FixInstructions guide={GUIDE} />);

    expect(screen.getByText(GUIDE.aiInstruction)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Copiar: a instrução para a IA" })).toBeTruthy();
  });

  it("opens and closes the manual steps", () => {
    render(<FixInstructions guide={GUIDE} />);
    const toggle = screen.getByRole("button", { name: /Ver o passo a passo/ });
    expect(screen.queryByText(GUIDE.manualCode)).toBeNull();

    fireEvent.click(toggle);
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByText(GUIDE.manualCode)).toBeTruthy();

    fireEvent.click(toggle);
    expect(screen.queryByText(GUIDE.manualCode)).toBeNull();
  });
});
