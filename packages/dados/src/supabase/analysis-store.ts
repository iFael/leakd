import type { Result } from "@leakd/motor";

import type { AnalysisDetails, StoredAnalysis } from "../contract/records";
import type { AnalysisStore } from "../contract/stores";
import type { LeakdClient } from "./leakd-client";
import type { AnalysisRow } from "./rows";
import { toAnalysisDetails } from "./to-analysis-details";
import { toStoredAnalysis } from "./to-records";

const ANALYSIS_COLUMNS =
  "id, app_id, owner_id, status, score, findings, reports, unreachable_reason, started_at, finished_at";

export const ANALYSIS_ERRORS = {
  unavailable: "Não foi possível falar com o banco agora.",
} as const;

function toAnalyses(rows: readonly AnalysisRow[]): Result<readonly StoredAnalysis[]> {
  const analyses: StoredAnalysis[] = [];
  for (const row of rows) {
    const analysis = toStoredAnalysis(row);
    if (!analysis.isSuccess) {
      return analysis;
    }
    analyses.push(analysis.value);
  }
  return { isSuccess: true, value: analyses };
}

async function listAnalyses(
  client: LeakdClient,
  appId: string,
  limit?: number,
): Promise<Result<readonly StoredAnalysis[]>> {
  const query = client
    .from("analyses")
    .select(ANALYSIS_COLUMNS)
    .eq("app_id", appId)
    .order("started_at", { ascending: false });
  const { data, error } = await (limit === undefined ? query : query.limit(limit));
  if (error !== null) {
    return { isSuccess: false, reason: ANALYSIS_ERRORS.unavailable };
  }
  return toAnalyses(data);
}

async function getAnalysisDetails(
  client: LeakdClient,
  analysisId: string,
): Promise<Result<AnalysisDetails | null>> {
  const { data, error } = await client
    .from("analyses")
    .select(ANALYSIS_COLUMNS)
    .eq("id", analysisId)
    .maybeSingle();
  if (error !== null) return { isSuccess: false, reason: ANALYSIS_ERRORS.unavailable };
  return data === null ? { isSuccess: true, value: null } : toAnalysisDetails(data);
}

/** As análises de quem entrou, guardadas no Supabase. Só o motor escreve nelas. */
export function createAnalysisStore(client: LeakdClient): AnalysisStore {
  return {
    listAnalyses: (appId) => listAnalyses(client, appId),
    getAnalysisDetails: (analysisId) => getAnalysisDetails(client, analysisId),
    getLatestAnalysis: async (appId) => {
      const analyses = await listAnalyses(client, appId, 1);
      if (!analyses.isSuccess) {
        return analyses;
      }
      return { isSuccess: true, value: analyses.value[0] ?? null };
    },
  };
}
