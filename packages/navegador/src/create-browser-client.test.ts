import { createServer } from "node:net";
import type { AddressInfo } from "node:net";

import type { WebClient, WebRequest, WebResponse } from "@leakd/motor";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import type { BrowserLimits } from "./browser-settings";
import { createBrowserClient } from "./create-browser-client";
import { launchLockedBrowser } from "./launch-browser";

const SITE = "https://loja.exemplo";
const LIMITS: BrowserLimits = {
  pageTimeLimitMs: 15_000,
  settleTimeMs: 200,
  maximumTextLength: 500,
};
const signal = new AbortController().signal;

type Pages = Readonly<Record<string, Partial<WebResponse> | string>>;

const PAGES: Pages = {
  [`${SITE}/admin`]: { headers: { "content-type": "text/html" }, body: "<p>painel</p>" },
  [`${SITE}/`]: { headers: { "content-type": "text/html" }, body: "<p>loja</p>" },
};

function html(body: string): Partial<WebResponse> {
  return {
    headers: { "content-type": "text/html" },
    body: `<!doctype html><html><body>${body}</body></html>`,
  };
}

/** Uma sonda de mentira: responde só os endereços conhecidos e anota cada pedido. */
function fakeWeb(pages: Pages): WebClient & { readonly asked: WebRequest[] } {
  const asked: WebRequest[] = [];
  return {
    asked,
    fetch(request) {
      asked.push(request);
      const found = pages[request.url];
      if (found === undefined) return Promise.resolve({ isSuccess: false, reason: "unreachable" });
      if (typeof found === "string") return Promise.resolve({ isSuccess: false, reason: found });
      return Promise.resolve({
        isSuccess: true,
        value: {
          url: request.url,
          status: 200,
          headers: {},
          cookies: [],
          body: "",
          redirects: [],
          ...found,
        },
      });
    },
  };
}

function open(pages: Pages, url = `${SITE}/admin`) {
  const web = fakeWeb(pages);
  return { web, page: createBrowserClient({ web, limits: LIMITS }).open(url, signal) };
}

describe("browser client, reading what the visitor sees", () => {
  it("runs the app's JavaScript and reads the text it shows", async () => {
    const { page } = open({
      [`${SITE}/admin`]: html('<div id="app"></div><script src="/app.js"></script>'),
      [`${SITE}/app.js`]: {
        headers: { "content-type": "text/javascript" },
        body: 'document.getElementById("app").textContent = "Painel com 37 pedidos";',
      },
    });

    expect(await page).toEqual({
      isSuccess: true,
      value: {
        url: `${SITE}/admin`,
        status: 200,
        text: "Painel com 37 pedidos",
        hasPasswordField: false,
      },
    });
  }, 30_000);

  it("follows the server and the app to the login screen", async () => {
    const { page } = open({
      [`${SITE}/admin`]: { url: `${SITE}/painel`, ...html("redirecionado") },
      [`${SITE}/painel`]: html('<script>location.replace("/entrar")</script>'),
      [`${SITE}/entrar`]: html('<form><input type="password"></form>'),
    });

    const result = await page;

    expect(result.isSuccess && result.value.url).toBe(`${SITE}/entrar`);
    expect(result.isSuccess && result.value.hasPasswordField).toBe(true);
  }, 30_000);
});

describe("browser client, staying read-only and inside the probe", () => {
  it("never sends what would change the app, nor fetches images", async () => {
    const { page, web } = open({
      [`${SITE}/admin`]: html(
        '<img src="/foto.png"><script>fetch("/api/apagar", { method: "POST" }); navigator.sendBeacon("/api/rastro", "x");</script>ok',
      ),
    });

    await page;

    expect(web.asked.map((request) => request.url)).toEqual([`${SITE}/admin`]);
  }, 30_000);

  it("explains why the page did not open, with the probe's reason", async () => {
    expect(await open({ [`${SITE}/admin`]: "blocked-address" }).page).toEqual({
      isSuccess: false,
      reason: "blocked-address",
    });
  }, 30_000);

  it("refuses addresses that are not web pages", async () => {
    const client = createBrowserClient({ web: fakeWeb({}) });

    expect(await client.open("file:///etc/passwd", signal)).toEqual({
      isSuccess: false,
      reason: "invalid-address",
    });
  });
});

describe("browser client, with no way around the probe", () => {
  let connections = 0;
  const server = createServer((socket) => {
    connections += 1;
    socket.destroy();
  });
  let port = 0;

  beforeAll(async () => {
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
    port = (server.address() as AddressInfo).port;
  });
  afterAll(() => {
    server.close();
  });

  it("does not let a WebSocket reach the machine directly", async () => {
    const { page } = open({
      [`${SITE}/admin`]: html(
        `<script>new WebSocket("ws://127.0.0.1:${String(port)}/"); new WebSocket("ws://localhost:${String(port)}/");</script>ok`,
      ),
    });

    await page;

    expect(connections).toBe(0);
  }, 30_000);
});

describe("browser client, when things go wrong", () => {
  it("stops when the time is up and the page never answers", async () => {
    const web: WebClient = {
      // Nunca responde, nem quando o tempo acaba.
      fetch: () => new Promise(() => undefined),
    };
    const client = createBrowserClient({ web, limits: { ...LIMITS, pageTimeLimitMs: 1_500 } });

    expect(await client.open(`${SITE}/admin`, signal)).toEqual({
      isSuccess: false,
      reason: "time-limit-reached",
    });
  }, 30_000);

  it("says the browser is unavailable when it cannot start", async () => {
    const client = createBrowserClient({
      web: fakeWeb({}),
      limits: LIMITS,
      launch: () => Promise.reject(new Error("sem navegador")),
    });

    expect(await client.open(`${SITE}/admin`, signal)).toEqual({
      isSuccess: false,
      reason: "unavailable",
    });
  });

  it("closes pop-up messages, cuts long text and skips what is not a web address", async () => {
    const { page, web } = open({
      [`${SITE}/admin`]: html(
        `<script src="data:text/javascript,void 0"></script><script src="/falta.js"></script><script src="/sem-tipo.js"></script><script>alert("oi")</script>${"a".repeat(800)}`,
      ),
      [`${SITE}/sem-tipo.js`]: { body: "void 0;" },
    });

    const result = await page;

    expect(result.isSuccess && result.value.text).toBe("a".repeat(LIMITS.maximumTextLength));
    expect(web.asked.map((request) => request.url)).toEqual([
      `${SITE}/admin`,
      `${SITE}/falta.js`,
      `${SITE}/sem-tipo.js`,
    ]);
  }, 30_000);
});

describe("browser client, one browser at a time", () => {
  it("never keeps two browsers open, even when pages are asked at the same time", async () => {
    let open = 0;
    let mostAtOnce = 0;
    const launch = async () => {
      const browser = await launchLockedBrowser();
      open += 1;
      mostAtOnce = Math.max(mostAtOnce, open);
      browser.on("disconnected", () => {
        open -= 1;
      });
      return browser;
    };
    const client = createBrowserClient({ web: fakeWeb(PAGES), limits: LIMITS, launch });

    const results = await Promise.all([
      client.open(`${SITE}/admin`, signal),
      client.open(`${SITE}/`, signal),
    ]);

    expect(results.map((result) => result.isSuccess)).toEqual([true, true]);
    expect(mostAtOnce).toBe(1);
  }, 30_000);

  it("gives up when the time ran out while waiting for its turn", async () => {
    const client = createBrowserClient({ web: fakeWeb(PAGES), limits: LIMITS });

    expect(await client.open(`${SITE}/admin`, AbortSignal.abort())).toEqual({
      isSuccess: false,
      reason: "time-limit-reached",
    });
  });
});

describe("browser client, never passing a page it could not read", () => {
  it("does not pass a page off as empty when time runs out before reading it", async () => {
    const client = createBrowserClient({
      web: fakeWeb(PAGES),
      limits: { ...LIMITS, pageTimeLimitMs: 1_500, settleTimeMs: 2_000 },
    });

    expect(await client.open(`${SITE}/admin`, signal)).toEqual({
      isSuccess: false,
      reason: "time-limit-reached",
    });
  }, 30_000);

  it("does not count the time to open the browser against the page", async () => {
    const slowLaunch = async () => {
      await new Promise((resolve) => setTimeout(resolve, 2_000));
      return launchLockedBrowser();
    };
    const client = createBrowserClient({
      web: fakeWeb(PAGES),
      limits: { ...LIMITS, pageTimeLimitMs: 1_500 },
      launch: slowLaunch,
    });

    expect((await client.open(`${SITE}/admin`, signal)).isSuccess).toBe(true);
  }, 30_000);

  it("gives up when the time ran out while the browser was opening", async () => {
    const controller = new AbortController();
    const slowLaunch = async () => {
      controller.abort();
      return launchLockedBrowser();
    };
    const client = createBrowserClient({ web: fakeWeb(PAGES), limits: LIMITS, launch: slowLaunch });

    expect(await client.open(`${SITE}/admin`, controller.signal)).toEqual({
      isSuccess: false,
      reason: "time-limit-reached",
    });
  }, 30_000);
});
