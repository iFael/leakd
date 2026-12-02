import { createTestConfig } from "@leakd/config/vitest";

// A sonda é a porta do motor para a internet: exige a mesma cobertura do motor.
const SONDA_MINIMUM_COVERAGE = 90;

export default createTestConfig({ minimumCoverage: SONDA_MINIMUM_COVERAGE });
