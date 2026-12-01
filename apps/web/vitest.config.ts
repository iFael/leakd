import { fileURLToPath } from "node:url";

import { createTestConfig } from "@leakd/config/vitest";
import { mergeConfig } from "vitest/config";

// As rotas em src/app só montam as telas; a lógica e as telas ficam em features e shared.
const COVERAGE_INCLUDE = ["src/features/**/*.{ts,tsx}", "src/shared/**/*.{ts,tsx}", "src/proxy.ts"];

// Os testes não leem o .env.local de quem roda; usam sempre estes valores.
const TEST_ENVIRONMENT = {
  NEXT_PUBLIC_SITE_URL: "http://localhost:3000",
  NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:54321",
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_testes",
  NEXT_PUBLIC_TURNSTILE_SITE_KEY: "1x00000000000000000000AA",
};

export default mergeConfig(createTestConfig({ coverageInclude: COVERAGE_INCLUDE }), {
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  // O tsconfig deixa o JSX para o Next; nos testes quem transforma é o Vitest.
  oxc: { jsx: { runtime: "automatic" } },
  test: { env: TEST_ENVIRONMENT },
});
