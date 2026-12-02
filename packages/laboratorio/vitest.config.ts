import { createTestConfig } from "@leakd/config/vitest";

// O laboratório prova o motor de ponta a ponta: exige a mesma cobertura dele.
const LABORATORIO_MINIMUM_COVERAGE = 90;

export default createTestConfig({ minimumCoverage: LABORATORIO_MINIMUM_COVERAGE });
