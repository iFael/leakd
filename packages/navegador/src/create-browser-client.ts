import type { BrowserClient, BrowserPage, Result, WebClient } from "@leakd/motor";
import type { Browser, Page } from "puppeteer-core";

import type { BrowserLimits } from "./browser-settings";
import { DEFAULT_BROWSER_LIMITS } from "./browser-settings";
import { launchLockedBrowser } from "./launch-browser";
import type { ProbeLog } from "./route-through-probe";
import { routeThroughProbe } from "./route-through-probe";

export interface BrowserClientSettings {
  /** A porta para a internet, com as travas. Todo pedido do navegador passa por ela. */
  readonly web: WebClient;
  readonly limits?: BrowserLimits;
  /** Só os testes trocam: abre o navegador. */
  readonly launch?: () => Promise<Browser>;
}

/**
 * Um navegador de verdade, aberto do zero para cada página: sem login, sem cookies
 * guardados e sem nada de uma página vazar para a outra.
 */
export function createBrowserClient(settings: BrowserClientSettings): BrowserClient {
  const limits = settings.limits ?? DEFAULT_BROWSER_LIMITS;
  const launch = settings.launch ?? launchLockedBrowser;
  return {
    async open(url: string, signal: AbortSignal): Promise<Result<BrowserPage>> {
      if (!/^https?:\/\//i.test(url)) return { isSuccess: false, reason: "invalid-address" };
      return oneAtATime(async () => {
        // Esperou demais na fila: o tempo de quem pediu já acabou.
        if (signal.aborted) return { isSuccess: false, reason: "time-limit-reached" };
        return openInNewBrowser(url, signal, { ...settings, limits, launch });
      });
    },
  };
}

/**
 * O Chromium da Vercel não abre uma segunda cópia enquanto a primeira está aberta.
 * Por isso, neste processo, só um navegador fica aberto por vez; os outros esperam.
 */
let browserQueue: Promise<unknown> = Promise.resolve();

function oneAtATime<T>(work: () => Promise<T>): Promise<T> {
  const turn = browserQueue.then(work, work);
  browserQueue = turn.catch(() => undefined);
  return turn;
}

interface OpenSettings {
  readonly web: WebClient;
  readonly limits: BrowserLimits;
  readonly launch: () => Promise<Browser>;
}

async function openInNewBrowser(
  url: string,
  signal: AbortSignal,
  { web, limits, launch }: OpenSettings,
): Promise<Result<BrowserPage>> {
  let browser: Browser | undefined;
  const close = (): void => {
    void quietly(browser?.close(), undefined);
  };
  let pageSignal = signal;
  signal.addEventListener("abort", close, { once: true });
  try {
    browser = await launch().catch(() => undefined);
    // Sem navegador não dá para concluir nada: é falha do Leakd, não do app.
    if (browser === undefined) return { isSuccess: false, reason: "unavailable" };
    if (signal.aborted) return { isSuccess: false, reason: "time-limit-reached" };
    // O tempo da página conta só depois de o navegador abrir: abrir é custo do Leakd, não do app.
    pageSignal = AbortSignal.any([signal, AbortSignal.timeout(limits.pageTimeLimitMs)]);
    pageSignal.addEventListener("abort", close, { once: true });
    return await openPage(browser, url, { web, limits, signal: pageSignal });
  } catch {
    return { isSuccess: false, reason: failureReason(pageSignal) };
  } finally {
    signal.removeEventListener("abort", close);
    pageSignal.removeEventListener("abort", close);
    await quietly(browser?.close(), undefined);
  }
}

interface PageWork {
  readonly web: WebClient;
  readonly limits: BrowserLimits;
  readonly signal: AbortSignal;
}

async function openPage(
  browser: Browser,
  url: string,
  work: PageWork,
): Promise<Result<BrowserPage>> {
  const page = await browser.newPage();
  const log: ProbeLog = {};
  await prepare(page, work, log);
  const response = await quietly(
    page.goto(url, { waitUntil: "load", timeout: work.limits.pageTimeLimitMs }),
    null,
  );
  if (response === null) {
    return { isSuccess: false, reason: log.documentFailure ?? failureReason(work.signal) };
  }
  await settle(page, work.limits);
  return readPage(page, response.status(), work);
}

async function prepare(page: Page, work: PageWork, log: ProbeLog): Promise<void> {
  await page.setBypassServiceWorker(true);
  await page.setRequestInterception(true);
  page.on("request", (request) => {
    void routeThroughProbe({ web: work.web, signal: work.signal, log })(request);
  });
  page.on("dialog", (dialog) => {
    void quietly(dialog.dismiss(), undefined);
  });
}

/** Espera o app terminar de buscar dados e, se for o caso, mandar para outra tela. */
async function settle(page: Page, limits: BrowserLimits): Promise<void> {
  const waitForQuiet = (): Promise<unknown> =>
    quietly(
      page.waitForNetworkIdle({ idleTime: 300, timeout: limits.settleTimeMs * 3 }),
      undefined,
    );
  await waitForQuiet();
  await new Promise((resolve) => setTimeout(resolve, limits.settleTimeMs));
  await waitForQuiet();
}

/**
 * Lê o que a página mostra. Se não der para ler (o tempo acabou e o navegador fechou,
 * por exemplo), é falha: uma página vazia pareceria fechada e aprovaria no escuro.
 */
async function readPage(page: Page, status: number, work: PageWork): Promise<Result<BrowserPage>> {
  const content = await quietly<PageContent | undefined>(
    page.evaluate<[], () => PageContent>(READ_PAGE),
    undefined,
  );
  if (content === undefined || work.signal.aborted) {
    return { isSuccess: false, reason: failureReason(work.signal) };
  }
  return {
    isSuccess: true,
    value: {
      url: page.url(),
      status,
      text: content.text.slice(0, work.limits.maximumTextLength),
      hasPasswordField: content.hasPasswordField,
    },
  };
}

/** Sem um motivo da sonda: ou o tempo acabou, ou a página simplesmente não abriu. */
function failureReason(signal: AbortSignal): string {
  return signal.aborted ? "time-limit-reached" : "unreachable";
}

interface PageContent {
  readonly text: string;
  readonly hasPasswordField: boolean;
}

/** Roda dentro da página, por isso vai como texto: o que a pessoa vê e se pede senha. */
const READ_PAGE = `({
  text: document.body ? document.body.innerText : "",
  hasPasswordField: document.querySelector('input[type="password" i]') !== null,
})`;

/** Uma etapa que pode falhar sem atrapalhar: fica com o valor de reserva. */
function quietly<T>(work: Promise<T> | undefined, fallback: T): Promise<T> {
  return (work ?? Promise.resolve(fallback)).catch(() => fallback);
}
