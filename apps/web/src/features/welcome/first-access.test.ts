import type { Account } from "@leakd/dados";
import { describe, expect, it } from "vitest";

import { firstAccessPath, welcomePath } from "./first-access";

function account(hasSeenWelcome: boolean): { isSuccess: true; value: Account } {
  return {
    isSuccess: true,
    value: {
      id: "pessoa-1",
      displayName: "",
      email: "ana@exemplo.com",
      hasSeenWelcome,
      alerts: { newProblemEmail: true, weeklySummary: false },
    },
  };
}

describe("firstAccessPath", () => {
  it("sends a new account through the welcome, keeping the destination", () => {
    expect(firstAccessPath("/planos", account(false))).toBe("/boas-vindas?voltar=%2Fplanos");
  });

  it("goes straight on for someone who has seen the welcome", () => {
    expect(firstAccessPath("/planos", account(true))).toBe("/planos");
  });

  it("never blocks the sign-in when the account cannot be read", () => {
    expect(firstAccessPath("/meus-apps", { isSuccess: false, reason: "fora do ar" })).toBe(
      "/meus-apps",
    );
  });
});

describe("welcomePath", () => {
  it("keeps the destination in the address", () => {
    expect(welcomePath("/meus-apps")).toBe("/boas-vindas?voltar=%2Fmeus-apps");
  });
});
