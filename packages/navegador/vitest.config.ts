import { createTestConfig } from "@leakd/config/vitest";

// O navegador abre sites de outras pessoas: exige a mesma cobertura da sonda.
const NAVEGADOR_MINIMUM_COVERAGE = 90;

export default createTestConfig({ minimumCoverage: NAVEGADOR_MINIMUM_COVERAGE });
