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
): Promise<Result<readonly StoredAnalysis[]>> {
  const { data, error } = await client
    .from("analyses")
    .select(ANALYSIS_COLUMNS)
    .eq("app_id", appId)
    .order("started_at", { ascending: false });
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

async function getLatestAnalysis(
  client: LeakdClient,
  appId: string,
): Promise<Result<AnalysisDetails | null>> {
  const { data, error } = await client
    .from("analyses")
    .select(ANALYSIS_COLUMNS)
    .eq("app_id", appId)
    .order("started_at", { ascending: false })
    .limit(1);
  if (error !== null) return { isSuccess: false, reason: ANALYSIS_ERRORS.unavailable };
  const row = data[0];
  return row === undefined ? { isSuccess: true, value: null } : toAnalysisDetails(row);
}

/** As análises de quem entrou, guardadas no Supabase. Só o motor escreve nelas. */
export function createAnalysisStore(client: LeakdClient): AnalysisStore {
  return {
    listAnalyses: (appId) => listAnalyses(client, appId),
    getAnalysisDetails: (analysisId) => getAnalysisDetails(client, analysisId),
    getLatestAnalysis: (appId) => getLatestAnalysis(client, appId),
  };
}
