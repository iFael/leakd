import { defineConfig } from "vitest/config";

const DEFAULT_MINIMUM_COVERAGE = 80;

/**
 * Configuração de testes compartilhada. Cada parte escolhe a cobertura mínima;
 * o motor, por exemplo, exige 90% (padrões de código, seção 9).
 */
export function createTestConfig({ minimumCoverage = DEFAULT_MINIMUM_COVERAGE } = {}) {
  return defineConfig({
    test: {
      include: ["src/**/*.test.{ts,tsx}"],
      clearMocks: true,
      restoreMocks: true,
      coverage: {
        provider: "v8",
        include: ["src/**/*.{ts,tsx}"],
        // Arquivos index só reexportam; não têm lógica para testar.
        exclude: ["src/**/*.test.{ts,tsx}", "src/**/index.ts"],
        reporter: ["text", "html"],
        thresholds: {
          lines: minimumCoverage,
          functions: minimumCoverage,
          branches: minimumCoverage,
          statements: minimumCoverage,
        },
      },
    },
  });
}
