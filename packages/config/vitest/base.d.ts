import type { UserConfig } from "vitest/config";

export interface TestConfigOptions {
  readonly minimumCoverage?: number;
  /** Quais arquivos entram na medição de cobertura. Padrão: todo o src. */
  readonly coverageInclude?: readonly string[];
}

export function createTestConfig(options?: TestConfigOptions): UserConfig;
