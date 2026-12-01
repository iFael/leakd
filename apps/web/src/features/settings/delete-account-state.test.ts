import { describe, expect, it } from "vitest";

import { isDeleteConfirmed } from "./delete-account-state";

function formWith(confirmation?: string): FormData {
  const form = new FormData();
  if (confirmation !== undefined) {
    form.set("confirmacao", confirmation);
  }
  return form;
}

describe("isDeleteConfirmed", () => {
  it("accepts the confirmation word, ignoring case and spaces", () => {
    expect(isDeleteConfirmed(formWith("EXCLUIR"))).toBe(true);
    expect(isDeleteConfirmed(formWith("  excluir "))).toBe(true);
  });

  it("refuses anything else", () => {
    expect(isDeleteConfirmed(formWith())).toBe(false);
    expect(isDeleteConfirmed(formWith(""))).toBe(false);
    expect(isDeleteConfirmed(formWith("EXCLUI"))).toBe(false);
  });
});
