import type { AnalysisRecord, UnreachableAnalysis } from "./analysis";
import { EXAMPLE_ANALYSIS } from "./example-analysis";
import { SECURE_EXAMPLE_ANALYSIS } from "./example-secure-analysis";

/** Análise de exemplo de um app que não abriu. */
export const UNREACHABLE_EXAMPLE_ANALYSIS: UnreachableAnalysis = {
  id: "fora-do-ar",
  appAddress: "portfolio.exemplo.com",
  checkedAt: "há 2 meses",
  status: "unreachable",
};

const EXAMPLE_ANALYSES: readonly AnalysisRecord[] = [
  EXAMPLE_ANALYSIS,
  SECURE_EXAMPLE_ANALYSIS,
  UNREACHABLE_EXAMPLE_ANALYSIS,
];

/** Por enquanto só existem as análises de exemplo. O banco de dados chega na Etapa 3. */
export function findAnalysis(analysisId: string): AnalysisRecord | undefined {
  return EXAMPLE_ANALYSES.find((analysis) => analysis.id === analysisId);
}
