import type { AnalysisRecorder } from "@leakd/dados/motor";
import { analyzeApp, summarizeReports } from "@leakd/motor";
import type { CheckReport } from "@leakd/motor";

import type { InternetClients } from "./internet-clients";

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
  readonly timeLimitInMs?: number;
}

/**
 * Roda o motor no app e grava o resultado. Nunca deixa a análise presa em
 * "rodando": qualquer falha vira "não deu para terminar", com o motivo.
 */
export async function runAndRecord(job: AnalysisJob): Promise<void> {
  const signal = AbortSignal.timeout(job.timeLimitInMs ?? ANALYSIS_TIME_LIMIT_IN_MS);
  try {
    const analysis = await analyzeApp({ target: { url: job.address }, ...job.clients, signal });
    if (analysis.status === "unreachable") {
      await job.recorder.finishUnreachable(job.analysisId, toReason(analysis.reason));
      return;
    }
    const summary = summarizeReports(analysis.reports);
    const saved = await job.recorder.finishCompleted(job.analysisId, {
      score: summary.score,
      findings: summary.findings,
      reports: analysis.reports.map(describeReport),
    });
    // O banco recusou o resultado: a análise não pode ficar "rodando" para sempre.
    if (!saved.isSuccess) await job.recorder.finishUnreachable(job.analysisId, UNEXPECTED_FAILURE);
  } catch {
    await job.recorder.finishUnreachable(job.analysisId, UNEXPECTED_FAILURE);
  }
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
