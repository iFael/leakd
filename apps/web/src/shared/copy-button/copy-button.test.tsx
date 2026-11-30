// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CopyButton } from "./copy-button";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function stubClipboard(writeText: (text: string) => Promise<void>): void {
  vi.stubGlobal("navigator", { clipboard: { writeText } });
}

describe("CopyButton", () => {
  it("copies the text and says so", async () => {
    const writeText = vi.fn(() => Promise.resolve());
    stubClipboard(writeText);
    render(<CopyButton text="npx leakd" description="o comando" />);

    fireEvent.click(screen.getByRole("button", { name: "Copiar: o comando" }));

    await waitFor(() => {
      expect(screen.getByRole("button").textContent).toBe("Copiado");
    });
    expect(writeText).toHaveBeenCalledWith("npx leakd");
  });

  it("says when copying fails", async () => {
    stubClipboard(() => Promise.reject(new Error("blocked")));
    render(<CopyButton text="npx leakd" description="o comando" />);

    fireEvent.click(screen.getByRole("button"));

    await waitFor(() => {
      expect(screen.getByRole("button").textContent).toBe("Não deu para copiar");
    });
  });
});
