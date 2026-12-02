import { defineConfig, devices } from "@playwright/test";

// O robô de telas: abre o site de verdade (já montado com `next build`) ligado a um
// banco e login locais (`supabase start`) e passa pelos caminhos como uma pessoa.
const SITE_URL = "http://localhost:3000";
const isCi = process.env.CI !== undefined;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  forbidOnly: isCi,
  retries: isCi ? 1 : 0,
  workers: 1,
  reporter: isCi ? [["list"], ["github"]] : "list",
  use: {
    baseURL: SITE_URL,
    locale: "pt-BR",
    trace: "off",
    ...(process.env.PLAYWRIGHT_CHROMIUM_PATH === undefined
      ? {}
      : { launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH } }),
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "pnpm start",
    url: SITE_URL,
    reuseExistingServer: !isCi,
    timeout: 60_000,
  },
});
