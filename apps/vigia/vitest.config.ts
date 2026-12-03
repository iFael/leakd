import { createTestConfig } from "@leakd/config/vitest";

// O vigia roda sozinho toda semana e manda e-mails: mesma cobertura do motor.
const MONITOR_MINIMUM_COVERAGE = 90;

export default createTestConfig({
  minimumCoverage: MONITOR_MINIMUM_COVERAGE,
  // main.ts só liga as peças com as chaves do ambiente; os ajudantes são dos testes.
  coverageInclude: ["src/**/*.ts", "!src/main.ts", "!src/**/*.test-helper.ts"],
});
