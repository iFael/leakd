// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { PassedChecks } from "./passed-checks";

afterEach(cleanup);

const CHECKS = ["Conexão segura (HTTPS)", "Bibliotecas atualizadas"];

describe("PassedChecks", () => {
  it("starts closed and shows how many checks passed", () => {
    render(<PassedChecks checks={CHECKS} />);

    const button = screen.getByRole("button", { name: "Ver o que já está certo (2)" });

    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByRole("list")).toBeNull();
  });

  it("opens and closes the list", () => {
    render(<PassedChecks checks={CHECKS} />);

    fireEvent.click(screen.getByRole("button"));
    expect(screen.getAllByRole("listitem").map((item) => item.textContent)).toEqual(CHECKS);
    expect(screen.getByRole("button").textContent).toBe("Esconder o que está certo");

    fireEvent.click(screen.getByRole("button"));
    expect(screen.queryByRole("list")).toBeNull();
  });
});
