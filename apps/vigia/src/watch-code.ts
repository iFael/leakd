import type { WatchedCodeApp } from "@leakd/dados/motor";
import { readCodeVersion } from "@leakd/execucao";
import type { InsideReaderParts } from "@leakd/execucao";

import type { AppOutcome, MonitorDeps } from "./check-app";
import { checkApp } from "./check-app";
import { runInPool } from "./run-in-pool";

/** Limites da rodada de hora em hora que procura código novo. */
export const WATCH_SETTINGS = {
  maximumApps: 200,
  concurrency: 5,
  /** Tempo para perguntar à plataforma qual é a versão atual do código. */
  versionTimeLimitInMs: 30_000,
} as const;

/** O que a rodada viu em cada app: sem mudança, a primeira olhada, código novo ou sem resposta. */
export type WatchOutcome = "unchanged" | "first-look" | "unreadable" | AppOutcome;

export interface WatchReport {
  readonly outcomes: Readonly<Record<WatchOutcome, number>>;
  /** Algo precisa de atenção: a tarefa termina com falha. */
  readonly isAttentionNeeded: boolean;
}

/** O vigia com o que precisa para olhar o código por dentro. */
export type WatchDeps = MonitorDeps & { readonly inside: InsideReaderParts };

/**
 * De hora em hora: pergunta à plataforma qual é a versão atual do código de cada app
 * vigiado. Se o código mudou desde a última olhada, analisa de novo e avisa o dono
 * por e-mail quando aparece problema novo. Só pergunta a versão: o código só é lido
 * quando mudou.
 */
export async function watchCode(deps: WatchDeps): Promise<WatchReport> {
  const startedAt = performance.now();
  const outcomes: Record<WatchOutcome, number> = {
    unchanged: 0,
    "first-look": 0,
    unreadable: 0,
    analyzed: 0,
    alerted: 0,
    "proof-gone": 0,
    skipped: 0,
    failed: 0,
  };
  const watched = await deps.desk.listWatchedCode(WATCH_SETTINGS.maximumApps);
  await runInPool(
    watched.isSuccess ? watched.value : [],
    WATCH_SETTINGS.concurrency,
    async (app) => {
      const outcome = await watchOne(app, deps).catch((): WatchOutcome => "failed");
      outcomes[outcome] += 1;
    },
  );
  const isAttentionNeeded = !watched.isSuccess;
  await deps.log.record({
    level: isAttentionNeeded ? "error" : "info",
    event: "monitor.code-watch",
    outcome: isAttentionNeeded ? "needs-attention" : "ok",
    durationMs: performance.now() - startedAt,
    details: { ...outcomes },
  });
  return { outcomes, isAttentionNeeded };
}

async function watchOne(app: WatchedCodeApp, deps: WatchDeps): Promise<WatchOutcome> {
  const signal = AbortSignal.timeout(WATCH_SETTINGS.versionTimeLimitInMs);
  const version = await readCodeVersion(app.id, deps.inside, signal);
  if (version === undefined) return "unreadable";
  if (version === app.checkedVersion) return "unchanged";
  // Na primeira olhada só guarda a versão: não há com o que comparar.
  if (app.checkedVersion === null) {
    await deps.desk.saveCheckedVersion(app.id, version);
    return "first-look";
  }
  const outcome = await checkApp(app, deps);
  // Se a análise nem começou, a versão fica como estava e a próxima rodada tenta de novo.
  if (outcome !== "failed") await deps.desk.saveCheckedVersion(app.id, version);
  return outcome;
}
