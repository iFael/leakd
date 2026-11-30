import { createTestConfig } from "@leakd/config/vitest";

const MOTOR_MINIMUM_COVERAGE = 90;

export default createTestConfig({ minimumCoverage: MOTOR_MINIMUM_COVERAGE });
