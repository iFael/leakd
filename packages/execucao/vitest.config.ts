import { createTestConfig } from "@leakd/config/vitest";

// A execução decide quando o motor roda e o que fica gravado: mesma cobertura do motor.
const EXECUTION_MINIMUM_COVERAGE = 90;

export default createTestConfig({ minimumCoverage: EXECUTION_MINIMUM_COVERAGE });
