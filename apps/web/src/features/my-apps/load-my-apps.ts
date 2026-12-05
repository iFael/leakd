import "server-only";

import { createAnalysisStore, createAppStore } from "@leakd/dados";
import type { Result } from "@leakd/motor";

import { createSupabaseServerClient } from "@/shared/supabase/server-client";

import { toAppSummary } from "./app-summary";
import type { AppSummary } from "./app-summary";

/** Os apps de quem entrou, cada um com a última verificação. */
export async function loadMyApps(now: Date): Promise<Result<readonly AppSummary[]>> {
  const client = await createSupabaseServerClient();
  const appStore = createAppStore(client);
  const [apps, sources] = await Promise.all([appStore.listApps(), appStore.listSourceKinds()]);
  if (!apps.isSuccess) {
    return apps;
  }
  if (!sources.isSuccess) return sources;
  const analyses = createAnalysisStore(client);
  const sourceKindsByApp = new Map<string, string[]>();
  for (const source of sources.value) {
    const kinds = sourceKindsByApp.get(source.appId) ?? [];
    kinds.push(source.kind);
    sourceKindsByApp.set(source.appId, kinds);
  }
  const rows = await Promise.all(
    apps.value.map(async (app): Promise<Result<AppSummary>> => {
      const latest = await analyses.getLatestAnalysis(app.id);
      return latest.isSuccess
        ? {
            isSuccess: true,
            value: {
              ...toAppSummary(app, latest.value, now),
              sourceKinds: sourceKindsByApp.get(app.id) ?? [],
            },
          }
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
