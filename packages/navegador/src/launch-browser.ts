import chromium from "@sparticuz/chromium";
import type { Browser } from "puppeteer-core";
import puppeteer from "puppeteer-core";

import { LOCKED_BROWSER_FLAGS } from "./browser-settings";

/** Abre um navegador novo, sem perfil guardado e com as travas ligadas. */
export async function launchLockedBrowser(): Promise<Browser> {
  return puppeteer.launch({
    args: await puppeteer.defaultArgs({
      args: [...chromium.args, ...LOCKED_BROWSER_FLAGS],
      headless: "shell",
    }),
    executablePath: await chromium.executablePath(),
    headless: "shell",
  });
}
