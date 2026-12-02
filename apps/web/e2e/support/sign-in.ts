import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";

import { lastMessageId, waitForSignInLink } from "./mailbox";

/** Pede o e-mail de entrar na tela "Entrar no Leakd" e devolve o link que chegou. */
export async function requestSignInLink(page: Page, email: string): Promise<string> {
  const previousMessageId = await lastMessageId(email);
  await page.goto("/entrar");
  await expect(page.getByRole("heading", { name: "Entrar no Leakd" })).toBeVisible();
  await page.getByRole("textbox", { name: "E-mail" }).fill(email);
  await page.getByRole("button", { name: "Continuar" }).click();
  const checkEmail = page.getByRole("heading", { name: "Confira seu e-mail" });
  // A mensagem de erro do campo (o Next também tem um aviso invisível com o mesmo papel).
  const error = page.locator("p[role=alert]");
  await expect(checkEmail.or(error).first()).toBeVisible();
  if (!(await checkEmail.isVisible())) {
    throw new Error(`O envio do e-mail falhou: ${await error.first().innerText()}`);
  }
  return waitForSignInLink(email, previousMessageId);
}

/** Entra pela primeira vez e pula as boas-vindas. */
export async function signInFirstTime(page: Page, email: string): Promise<void> {
  await page.goto(await requestSignInLink(page, email));
  await expect(page).toHaveURL(/\/boas-vindas/);
  await page.getByRole("button", { name: "Pular" }).click();
  await expect(page).not.toHaveURL(/\/boas-vindas/);
}
