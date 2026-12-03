import type { AppOutcome, MonitorDeps } from "./check-app";
import { checkApp } from "./check-app";
import { runInPool } from "./run-in-pool";
import { sendWeeklySummaries } from "./weekly-summary";

/** Limites da rodada: quantos apps por vez e quantos ao mesmo tempo. */
export const ROUND_SETTINGS = {
  maximumApps: 60,
  concurrency: 3,
  /** Mais erros que isso nas últimas 24 horas faz a tarefa falhar e o GitHub avisar por e-mail. */
  errorAlarmLimit: 25,
} as const;

export interface RoundReport {
  readonly outcomes: Readonly<Record<AppOutcome, number>>;
  readonly summariesSent: number;
  readonly eventsRemoved: number;
  readonly recentErrors: number;
  /** Algo precisa de atenção: a tarefa termina com falha. */
  readonly isAttentionNeeded: boolean;
}

/**
 * Uma rodada do vigia: analisa de novo os apps vigiados cuja semana venceu, avisa
 * os donos, manda os resumos de segunda-feira e cuida dos registros do sistema.
 */
export async function runRound(deps: MonitorDeps): Promise<RoundReport> {
  const startedAt = performance.now();
  const outcomes: Record<AppOutcome, number> = {
    analyzed: 0,
    alerted: 0,
    "proof-gone": 0,
    skipped: 0,
    failed: 0,
  };
  const due = await deps.desk.listDueApps(ROUND_SETTINGS.maximumApps);
  await runInPool(due.isSuccess ? due.value : [], ROUND_SETTINGS.concurrency, async (app) => {
    const outcome = await checkApp(app, deps).catch((): AppOutcome => "failed");
    outcomes[outcome] += 1;
  });
  const summariesSent = await sendWeeklySummaries(deps);
  const pruned = await deps.desk.pruneEvents();
  const errors = await deps.desk.countErrorsSince(24);
  const recentErrors = errors.isSuccess ? errors.value : 0;
  const isAttentionNeeded =
    !due.isSuccess ||
    !pruned.isSuccess ||
    !errors.isSuccess ||
    recentErrors > ROUND_SETTINGS.errorAlarmLimit;
  const report = {
    outcomes,
    summariesSent,
    eventsRemoved: pruned.isSuccess ? pruned.value : 0,
    recentErrors,
    isAttentionNeeded,
  };
  await deps.log.record({
    level: isAttentionNeeded ? "error" : "info",
    event: "monitor.round",
    outcome: isAttentionNeeded ? "needs-attention" : "ok",
    durationMs: performance.now() - startedAt,
    details: { ...outcomes, summariesSent, eventsRemoved: report.eventsRemoved, recentErrors },
  });
  return report;
}
