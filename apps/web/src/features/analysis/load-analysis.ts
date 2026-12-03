import "server-only";

import { createAnalysisStore, createAppStore } from "@leakd/dados";

import { createSupabaseServerClient } from "@/shared/supabase/server-client";

import type { AnalysisRecord } from "./analysis";
import { findAnalysis } from "./find-analysis";
import { toAnalysisRecord } from "./to-analysis-record";

/** Endereço no formato do banco: as análises de exemplo têm nomes, as de verdade, este formato. */
const STORED_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/**
 * A análise da pessoa, lida do banco. A trava do banco garante que a análise de
 * outra pessoa nunca aparece: ela simplesmente não é encontrada.
 */
export async function loadAnalysis(analysisId: string): Promise<AnalysisRecord | undefined> {
  if (!STORED_ID.test(analysisId)) return findAnalysis(analysisId);
  const client = await createSupabaseServerClient();
  const details = await createAnalysisStore(client).getAnalysisDetails(analysisId);
  if (!details.isSuccess || details.value === null) return undefined;
  const app = await createAppStore(client).getApp(details.value.appId);
  if (!app.isSuccess) return undefined;
  return toAnalysisRecord(details.value, app.value, new Date());
}
