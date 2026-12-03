import type { AnalysisRecorder, EventDetails, EventLog } from "@leakd/dados/motor";
import { analyzeApp, summarizeReports } from "@leakd/motor";
import type { CheckReport } from "@leakd/motor";

import type { InternetClients } from "./internet-clients";
import type { InsideReader } from "./read-inside";

/** O tempo total de uma análise. O servidor da Vercel dá até 300 segundos; sobra folga para gravar. */
export const ANALYSIS_TIME_LIMIT_IN_MS = 240_000;

/** Motivo gravado quando algo inesperado interrompe a análise. */
export const UNEXPECTED_FAILURE = "unexpected-error";

const REASON_PATTERN = /^[a-z-]{1,40}$/;

export interface AnalysisJob {
  readonly analysisId: string;
  readonly address: string;
  readonly recorder: AnalysisRecorder;
  readonly clients: InternetClients;
  /** Lê o app por dentro, pelas plataformas ligadas. Sem ele, a análise olha só de fora. */
  readonly readInside?: InsideReader;
  /** Onde fica o registro de como a análise terminou. */
  readonly log?: EventLog;
  readonly timeLimitInMs?: number;
}

/** Como a análise terminou, para o registro do sistema. */
interface JobOutcome {
  readonly outcome: string;
  readonly isSaved: boolean;
  readonly details?: EventDetails;
}

/**
 * Roda o motor no app e grava o resultado. Nunca deixa a análise presa em
 * "rodando": qualquer falha vira "não deu para terminar", com o motivo.
 */
export async function runAndRecord(job: AnalysisJob): Promise<void> {
  const startedAt = performance.now();
  const result = await analyzeAndSave(job);
  await job.log?.record({
    level: result.isSaved && result.outcome !== UNEXPECTED_FAILURE ? "info" : "error",
    event: result.isSaved ? "analysis.finished" : "analysis.save-failed",
    outcome: result.outcome,
    durationMs: performance.now() - startedAt,
    details: { analysisId: job.analysisId, ...result.details },
  });
}

async function analyzeAndSave(job: AnalysisJob): Promise<JobOutcome> {
  const signal = AbortSignal.timeout(job.timeLimitInMs ?? ANALYSIS_TIME_LIMIT_IN_MS);
  try {
    const inside = await job.readInside?.(signal);
    const analysis = await analyzeApp({
      target: { url: job.address },
      ...job.clients,
      signal,
      ...(inside === undefined ? {} : { inside }),
    });
    if (analysis.status === "unreachable") {
      return await closeUnreachable(job, toReason(analysis.reason));
    }
    const summary = summarizeReports(analysis.reports);
    const saved = await job.recorder.finishCompleted(job.analysisId, {
      score: summary.score,
      findings: summary.findings,
      reports: analysis.reports.map(describeReport),
    });
    // O banco recusou o resultado: a análise não pode ficar "rodando" para sempre.
    if (!saved.isSuccess) return await closeUnreachable(job, UNEXPECTED_FAILURE);
    return {
      outcome: "completed",
      isSaved: true,
      details: { findings: summary.findings.length, checks: analysis.reports.length },
    };
  } catch {
    return closeUnreachable(job, UNEXPECTED_FAILURE);
  }
}

async function closeUnreachable(job: AnalysisJob, reason: string): Promise<JobOutcome> {
  const closed = await job.recorder.finishUnreachable(job.analysisId, reason);
  return { outcome: reason, isSaved: closed.isSuccess };
}

/** O que cada verificação concluiu, sem os problemas (eles já vão na lista de achados). */
function describeReport({ checkId, outcome }: CheckReport): Readonly<Record<string, string>> {
  return "reason" in outcome
    ? { checkId, status: outcome.status, reason: outcome.reason }
    : { checkId, status: outcome.status };
}

function toReason(reason: string): string {
  return REASON_PATTERN.test(reason) ? reason : UNEXPECTED_FAILURE;
}
