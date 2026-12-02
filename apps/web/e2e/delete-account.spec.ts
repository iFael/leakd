import { expect, test } from "@playwright/test";

import { newTestEmail } from "./support/mailbox";
import { requestSignInLink, signInFirstTime } from "./support/sign-in";

test("excluir a conta apaga tudo e a próxima entrada começa do zero", async ({ page }) => {
  const email = newTestEmail("excluir");
  await signInFirstTime(page, email);
  await page.goto("/configuracoes");
  await page.getByLabel("Nome").fill("Conta que vai sumir");
  await page.getByRole("button", { name: "Salvar nome" }).click();
  await expect(page.getByText("Nome salvo.")).toBeVisible();

  await page.getByRole("button", { name: "Excluir conta e dados" }).click();
  await page.getByLabel("Digite EXCLUIR para confirmar").fill("EXCLUIR");
  await page.getByRole("button", { name: "Excluir para sempre" }).click();

  await expect(page).toHaveURL(/\/entrar/);
  await expect(page.getByText("Sua conta e todos os seus dados foram excluídos.")).toBeVisible();
  await page.goto("/configuracoes");
  await expect(page).toHaveURL(/\/entrar/);

  // Entrar de novo com o mesmo e-mail cria uma conta nova, sem nada da antiga.
  await page.goto(await requestSignInLink(page, email));
  await expect(page).toHaveURL(/\/boas-vindas/);
  await page.goto("/configuracoes");
  await expect(page.getByLabel("Nome")).not.toHaveValue("Conta que vai sumir");
});

test("sem digitar EXCLUIR a conta não é excluída", async ({ page }) => {
  const email = newTestEmail("nao-excluir");
  await signInFirstTime(page, email);
  await page.goto("/configuracoes");

  await page.getByRole("button", { name: "Excluir conta e dados" }).click();
  await page.getByLabel("Digite EXCLUIR para confirmar").fill("excluir sim");
  await page.getByRole("button", { name: "Excluir para sempre" }).click();

  await expect(page).toHaveURL(/\/configuracoes/);
  await page.reload();
  await expect(page.getByRole("textbox", { name: "E-mail" })).toHaveValue(email);
});
