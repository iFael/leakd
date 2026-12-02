import { expect, test } from "@playwright/test";

import { newTestEmail } from "./support/mailbox";
import { requestSignInLink, signInFirstTime } from "./support/sign-in";

const ONE_MINUTE_AND_A_BIT = 62_000;

test("quem não entrou é levado para a tela de entrar", async ({ page }) => {
  await page.goto("/meus-apps");

  await expect(page).toHaveURL(/\/entrar/);
  await expect(page.getByRole("heading", { name: "Entrar no Leakd" })).toBeVisible();
});

test("entra pelo botão do e-mail e vê as boas-vindas no primeiro acesso", async ({ page }) => {
  const email = newTestEmail("primeiro-acesso");

  await page.goto(await requestSignInLink(page, email));

  await expect(page).toHaveURL(/\/boas-vindas/);
  await expect(page.getByText("Olá! Boas-vindas ao Leakd.")).toBeVisible();
  await page.getByRole("button", { name: "Próximo" }).click();
  await page.getByRole("button", { name: "Próximo" }).click();
  await page.getByRole("button", { name: "Verificar meu primeiro app" }).click();
  await expect(page).toHaveURL("/");
});

test("as boas-vindas aparecem só no primeiro acesso", async ({ page }) => {
  // O login só manda um e-mail por minuto para o mesmo endereço; o teste espera esse minuto.
  test.setTimeout(150_000);
  const email = newTestEmail("segundo-acesso");
  await signInFirstTime(page, email);
  await page.context().clearCookies();

  await page.goto("/entrar");
  await page.getByRole("textbox", { name: "E-mail" }).fill(email);
  await page.getByRole("button", { name: "Continuar" }).click();
  await expect(page.getByText("Para pedir outro, espere um minuto.")).toBeVisible();

  await page.waitForTimeout(ONE_MINUTE_AND_A_BIT);
  await page.goto(await requestSignInLink(page, email));

  await expect(page).not.toHaveURL(/\/boas-vindas/);
  await page.goto("/meus-apps");
  await expect(page.getByRole("heading", { name: "Meus apps" })).toBeVisible();
});

test("o mesmo link de e-mail não serve duas vezes", async ({ page, browser }) => {
  const email = newTestEmail("link-usado");
  const link = await requestSignInLink(page, email);
  await page.goto(link);
  await expect(page).toHaveURL(/\/boas-vindas/);

  const otherDevice = await browser.newPage();
  await otherDevice.goto(link);

  await expect(otherDevice).toHaveURL(/\/entrar\/link-vencido/);
  await otherDevice.close();
});

test("as telas da conta mostram os dados de quem entrou", async ({ page }) => {
  const email = newTestEmail("telas");
  await signInFirstTime(page, email);

  await page.goto("/meus-apps");
  await expect(page.getByRole("heading", { name: "Meus apps" })).toBeVisible();

  await page.goto("/configuracoes");
  await expect(page.getByRole("heading", { name: "Configurações" })).toBeVisible();
  await expect(page.getByRole("textbox", { name: "E-mail" })).toHaveValue(email);

  await page.getByLabel("Nome").fill("Robô de Testes");
  await page.getByRole("button", { name: "Salvar nome" }).click();
  await expect(page.getByText("Nome salvo.")).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("Nome")).toHaveValue("Robô de Testes");
});

test("um e-mail incompleto mostra o erro e não manda nada", async ({ page }) => {
  await page.goto("/entrar");
  // O navegador aceita "nome@empresa", mas falta o final (.com, .com.br...).
  await page.getByRole("textbox", { name: "E-mail" }).fill("robo@empresa");
  await page.getByRole("button", { name: "Continuar" }).click();

  await expect(page.getByText("Confira o e-mail: parece que falta alguma coisa.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Entrar no Leakd" })).toBeVisible();
});

test("depois de sair, as telas pedem para entrar de novo", async ({ page }) => {
  await signInFirstTime(page, newTestEmail("sair"));
  await page.goto("/configuracoes");

  await page.getByRole("button", { name: "Sair da conta" }).click();

  await expect(page).toHaveURL(/\/entrar/);
  await page.goto("/meus-apps");
  await expect(page).toHaveURL(/\/entrar/);
});
