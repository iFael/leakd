// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { startAnalysis } from "@/features/run-analysis/run-analysis-actions";

import type { AppToProve } from "./load-app-to-prove";
import { CONFIRMED_STATE } from "./ownership-check-state";
import { checkOwnership } from "./prove-ownership-actions";
import { ProveOwnershipScreen } from "./prove-ownership-screen";

vi.mock("./prove-ownership-actions", () => ({ checkOwnership: vi.fn() }));
vi.mock("@/features/run-analysis/run-analysis-actions", () => ({ startAnalysis: vi.fn() }));

const TOKEN = `lkd-${"0".repeat(32)}`;
const APP: AppToProve = {
  id: "app-1",
  address: "https://meuapp.com.br",
  token: TOKEN,
  isProven: false,
};

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("ProveOwnershipScreen", () => {
  it("shows the app address and the line with its own code", () => {
    render(<ProveOwnershipScreen app={APP} />);

    expect(screen.getByText("meuapp.com.br")).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "Código no site" }).getAttribute("aria-pressed"),
    ).toBe("true");
    expect(screen.getByText(`<meta name="leakd-verificacao" content="${TOKEN}">`)).toBeTruthy();
  });

  it("switches to the domain record, with its name", () => {
    render(<ProveOwnershipScreen app={APP} />);

    fireEvent.click(screen.getByRole("button", { name: "Registro no domínio" }));

    expect(screen.getByText(`leakd-verificacao=${TOKEN}`)).toBeTruthy();
    expect(screen.getByText(/_leakd\.meuapp\.com\.br/)).toBeTruthy();
  });

  it("leads to connecting the hosting, where the proof happens by itself", () => {
    render(<ProveOwnershipScreen app={APP} />);

    fireEvent.click(screen.getByRole("button", { name: "Pela hospedagem" }));

    expect(screen.getByRole("link", { name: "Conectar a Vercel" }).getAttribute("href")).toBe(
      "/conectar?plataforma=Vercel",
    );
    expect(
      screen.getByRole("button", { name: "Já coloquei, conferir" }).hasAttribute("disabled"),
    ).toBe(true);
  });
});

describe("ProveOwnershipScreen check", () => {
  it("checks the proof for real and then lets the analysis start", async () => {
    vi.mocked(checkOwnership).mockResolvedValue(CONFIRMED_STATE);
    vi.mocked(startAnalysis).mockResolvedValue({ errorMessage: "" });
    render(<ProveOwnershipScreen app={APP} />);

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Já coloquei, conferir" }));
      await Promise.resolve();
    });

    expect(checkOwnership).toHaveBeenCalledWith("app-1", "meta-tag");
    expect(screen.getByText(CONFIRMED_STATE.message)).toBeTruthy();
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Começar a verificação" }));
      await Promise.resolve();
    });
    expect(startAnalysis).toHaveBeenCalledWith("app-1");
  });
});

describe("ProveOwnershipScreen start", () => {
  it("explains why the analysis could not start", async () => {
    vi.mocked(checkOwnership).mockResolvedValue(CONFIRMED_STATE);
    vi.mocked(startAnalysis).mockResolvedValue({
      errorMessage: "Este app já está sendo verificado.",
    });
    render(<ProveOwnershipScreen app={{ ...APP }} />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Já coloquei, conferir" }));
      await Promise.resolve();
    });

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Começar a verificação" }));
      await Promise.resolve();
    });

    expect(screen.getByRole("alert").textContent).toBe("Este app já está sendo verificado.");
  });

  it("explains what is missing when the code was not found", async () => {
    vi.mocked(checkOwnership).mockResolvedValue({
      status: "failed",
      message: "Ainda não achamos.",
    });
    render(<ProveOwnershipScreen app={APP} />);

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Já coloquei, conferir" }));
      await Promise.resolve();
    });

    expect(screen.getByText("Ainda não achamos.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Já coloquei, conferir" })).toBeTruthy();
  });

  it("goes straight to the analysis when the app is already proven", () => {
    render(<ProveOwnershipScreen app={{ ...APP, isProven: true }} />);

    expect(screen.getByRole("button", { name: "Começar a verificação" })).toBeTruthy();
  });
});
