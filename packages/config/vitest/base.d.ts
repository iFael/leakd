import type { UserConfig } from "vitest/config";

export interface TestConfigOptions {
  readonly minimumCoverage?: number;
}

export function createTestConfig(options?: TestConfigOptions): UserConfig;
