import { fileURLToPath } from "node:url";

import { createTestConfig } from "@leakd/config/vitest";
import { mergeConfig } from "vitest/config";

// As telas ganham testes na Etapa 2; por enquanto a cobertura mede a parte de segurança.
const COVERAGE_INCLUDE = ["src/shared/**/*.ts", "src/proxy.ts"];

// Os testes não leem o .env.local de quem roda; usam sempre estes valores.
const TEST_ENVIRONMENT = { NEXT_PUBLIC_SITE_URL: "http://localhost:3000" };

export default mergeConfig(createTestConfig({ coverageInclude: COVERAGE_INCLUDE }), {
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: { env: TEST_ENVIRONMENT },
});
