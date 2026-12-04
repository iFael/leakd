import { describe, expect, it } from "vitest";

import type { BrowserClient, BrowserPage } from "../../browser/browser-client";
import type { CheckOutcome } from "../../check/check-outcome";
import type { CodeSource, InsideSources } from "../../inside/inside-sources";
import { createCheckContext } from "../../testing/check-context.test-helper";
import { adminAreaCheck } from "./admin-area-check";

const SITE = "https://loja.exemplo/";
const HOME_TEXT = "Loja da Ana. Os melhores produtos com entrega rápida para todo o Brasil.";
const MISSING_TEXT = "Página não encontrada. Volte para a página inicial da loja.";
const ADMIN_TEXT = "Painel de administração. Usuários cadastrados: 1.204. Pedidos de hoje: 37.";

const CODE: CodeSource = {
  projectLabel: "ana/loja",
  files: [{ path: "src/app/admin/page.tsx", text: "" }],
  recentChanges: [],
  skippedFiles: 0,
};

function page(url: string, text: string, changes: Partial<BrowserPage> = {}): BrowserPage {
  return { url, status: 200, text, hasPasswordField: false, ...changes };
}

const FAILURE = { isSuccess: false, reason: "time-limit-reached" } as const;

/** Um navegador de mentira; `failing` lista os caminhos que não abrem. */
function fakeBrowser(
  admin: BrowserPage | "fails",
  failing: readonly string[] = [],
): BrowserClient & { opened: string[] } {
  const opened: string[] = [];
  return {
    opened,
    open(url) {
      opened.push(url);
      const { pathname } = new URL(url);
      if (failing.includes(pathname)) return Promise.resolve(FAILURE);
      if (pathname === "/admin") {
        return Promise.resolve(admin === "fails" ? FAILURE : { isSuccess: true, value: admin });
      }
      const text = pathname === "/" ? HOME_TEXT : MISSING_TEXT;
      return Promise.resolve({ isSuccess: true, value: page(url, text) });
    },
  };
}

function runWith(
  browser: BrowserClient,
  inside: InsideSources = { code: CODE },
): Promise<CheckOutcome> {
  return adminAreaCheck.run(createCheckContext({ site: { url: SITE }, browser, inside }));
}

describe("admin area check, when it applies", () => {
  it("does not apply without the code connected or without admin routes", async () => {
    expect(await runWith(fakeBrowser("fails"), {})).toEqual({
      status: "not-applicable",
      reason: "platform-not-connected",
    });
    expect((await runWith(fakeBrowser("fails"), { code: { ...CODE, files: [] } })).status).toBe(
      "not-applicable",
    );
  });

  it("does not conclude when the browser is missing or the page does not load", async () => {
    expect(
      await adminAreaCheck.run(createCheckContext({ site: { url: SITE }, inside: { code: CODE } })),
    ).toEqual({
      status: "inconclusive",
      reason: "unexpected-error",
    });
    expect(await runWith(fakeBrowser("fails"))).toEqual({
      status: "inconclusive",
      reason: "time-limit-reached",
    });
  });

  it("does not take the challenge of the anti-robot protection for a closed page", async () => {
    const challenged: BrowserClient = {
      open: () => Promise.resolve({ isSuccess: false, reason: "blocked-by-app" }),
    };

    expect(await runWith(challenged)).toEqual({ status: "inconclusive", reason: "blocked-by-app" });
  });
});

describe("admin area check, judging the page", () => {
  it("points to the admin area that opens without login", async () => {
    const browser = fakeBrowser(page(`${SITE}admin`, ADMIN_TEXT));
    const outcome = await runWith(browser);

    expect(outcome.status === "failed" && outcome.findings.map((found) => found.location)).toEqual([
      `${SITE}admin`,
    ]);
    expect(browser.opened).toEqual([`${SITE}admin`, SITE, `${SITE}leakd-pagina-que-nao-existe`]);
  });

  it("only opens the pages to compare when the admin area looks open", async () => {
    const browser = fakeBrowser(page(`${SITE}entrar`, HOME_TEXT));

    expect(await runWith(browser)).toEqual({ status: "passed" });
    expect(browser.opened).toEqual([`${SITE}admin`]);
  });

  it.each([["/"], ["/leakd-pagina-que-nao-existe"]])(
    "does not conclude when the page to compare (%s) does not open",
    async (path) => {
      expect(await runWith(fakeBrowser(page(`${SITE}admin`, ADMIN_TEXT), [path]))).toEqual({
        status: "inconclusive",
        reason: "time-limit-reached",
      });
    },
  );

  it.each([
    ["sends to the login page", page(`${SITE}entrar?voltar=/admin`, HOME_TEXT)],
    ["asks for a password", page(`${SITE}admin`, ADMIN_TEXT, { hasPasswordField: true })],
    ["says access is denied", page(`${SITE}admin`, "Acesso negado. Fale com quem cuida do app.")],
    ["answers 403", page(`${SITE}admin`, ADMIN_TEXT, { status: 403 })],
    ["shows the same screen as a missing page", page(`${SITE}admin`, MISSING_TEXT)],
    ["shows the home page for any address", page(`${SITE}admin`, HOME_TEXT)],
    ["is still loading", page(`${SITE}admin`, "Carregando…")],
  ])("passes when the page %s", async (_case, adminPage) => {
    expect(await runWith(fakeBrowser(adminPage))).toEqual({ status: "passed" });
  });
});
