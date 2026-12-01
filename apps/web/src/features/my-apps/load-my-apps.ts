import "server-only";

import { createAnalysisStore, createAppStore } from "@leakd/dados";
import type { Result } from "@leakd/motor";

import { createSupabaseServerClient } from "@/shared/supabase/server-client";

import { toAppSummary } from "./app-summary";
import type { AppSummary } from "./app-summary";

/** Os apps de quem entrou, cada um com a última verificação. */
export async function loadMyApps(now: Date): Promise<Result<readonly AppSummary[]>> {
  const client = await createSupabaseServerClient();
  const apps = await createAppStore(client).listApps();
  if (!apps.isSuccess) {
    return apps;
  }
  const analyses = createAnalysisStore(client);
  const rows = await Promise.all(
    apps.value.map(async (app): Promise<Result<AppSummary>> => {
      const latest = await analyses.getLatestAnalysis(app.id);
      return latest.isSuccess
        ? { isSuccess: true, value: toAppSummary(app, latest.value, now) }
        : latest;
    }),
  );
  const summaries: AppSummary[] = [];
  for (const row of rows) {
    if (!row.isSuccess) {
      return row;
    }
    summaries.push(row.value);
  }
  return { isSuccess: true, value: summaries };
}
