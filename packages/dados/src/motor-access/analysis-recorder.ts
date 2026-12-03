import type { Result } from "@leakd/motor";

import { STALE_ANALYSIS_MINUTES } from "../contract/records";

import type { MotorDatabase } from "./motor-database";

export const ANALYSIS_RECORDER_ERRORS = {
  alreadyRunning: "Já existe uma análise deste app em andamento.",
  notAllowed: "Este app ainda não tem a prova de dono.",
  unavailable: "Não foi possível falar com o banco agora.",
  tooMany: "Este app já foi verificado muitas vezes na última hora.",
} as const;

/** Quem pediu a análise: a pessoa, pelo botão, ou o vigia, na rodada semanal. */
export type AnalysisRequester = "person" | "monitor";

/** O que fica guardado de uma análise que terminou. Nada de segredo nem de dado pessoal. */
export interface CompletedAnalysis {
  readonly score: number | null;
  /** Os problemas, já com a pista filtrada pelo motor. */
  readonly findings: readonly unknown[];
  /** O que cada verificação concluiu. */
  readonly reports: readonly unknown[];
}

/** Grava o começo e o fim das análises. Só o motor usa, com o acesso próprio dele. */
export interface AnalysisRecorder {
  start(appId: string, ownerId: string, requestedBy: AnalysisRequester): Promise<Result<string>>;
  finishCompleted(analysisId: string, result: CompletedAnalysis): Promise<Result<null>>;
  finishUnreachable(analysisId: string, reason: string): Promise<Result<null>>;
}

/** Uma análise que ficou presa (o servidor caiu no meio) passa a "não deu para terminar". */
const CLOSE_STALE = `update public.analyses
  set status = 'unreachable', unreachable_reason = 'time-limit-reached', finished_at = now()
  where app_id = $1 and status = 'scanning'
    and started_at < now() - interval '${String(STALE_ANALYSIS_MINUTES)} minutes'`;

const START = `insert into public.analyses (app_id, owner_id, status, requested_by)
  values ($1, $2, 'scanning', $3) returning id`;

// O JSON vai como texto e o banco converte. Mandar direto como jsonb faz o cliente
// do Postgres codificar de novo, e o banco guardaria um texto em vez da lista.
const FINISH_COMPLETED = `update public.analyses
  set status = 'completed', score = $2::smallint,
      findings = $3::text::jsonb, reports = $4::text::jsonb,
      finished_at = now()
  where id = $1 and status = 'scanning'`;

const FINISH_UNREACHABLE = `update public.analyses
  set status = 'unreachable', unreachable_reason = $2, finished_at = now()
  where id = $1 and status = 'scanning'`;

// Códigos do Postgres: repetido (já tem uma rodando), recusado pela trava (app sem prova)
// e o limite de análises por hora, criado pelo Leakd.
const UNIQUE_VIOLATION = "23505";
const POLICY_VIOLATION = "42501";
const HOURLY_LIMIT_REACHED = "LK429";

export function createAnalysisRecorder(database: MotorDatabase): AnalysisRecorder {
  return {
    start: async (appId, ownerId, requestedBy) => {
      try {
        await database.execute(CLOSE_STALE, [appId]);
        const [row] = await database.queryRows(START, [appId, ownerId, requestedBy]);
        return typeof row?.id === "string"
          ? { isSuccess: true, value: row.id }
          : { isSuccess: false, reason: ANALYSIS_RECORDER_ERRORS.unavailable };
      } catch (error) {
        return { isSuccess: false, reason: describeStartError(error) };
      }
    },
    finishCompleted: (analysisId, result) =>
      finish(database, FINISH_COMPLETED, [
        analysisId,
        result.score === null ? null : String(result.score),
        JSON.stringify(result.findings),
        JSON.stringify(result.reports),
      ]),
    finishUnreachable: (analysisId, reason) =>
      finish(database, FINISH_UNREACHABLE, [analysisId, reason]),
  };
}

function describeStartError(error: unknown): string {
  const code =
    typeof error === "object" && error !== null && "code" in error ? error.code : undefined;
  if (code === UNIQUE_VIOLATION) return ANALYSIS_RECORDER_ERRORS.alreadyRunning;
  if (code === POLICY_VIOLATION) return ANALYSIS_RECORDER_ERRORS.notAllowed;
  if (code === HOURLY_LIMIT_REACHED) return ANALYSIS_RECORDER_ERRORS.tooMany;
  return ANALYSIS_RECORDER_ERRORS.unavailable;
}

async function finish(
  database: MotorDatabase,
  statement: string,
  values: readonly (string | null)[],
): Promise<Result<null>> {
  try {
    const changedRows = await database.execute(statement, values);
    return changedRows === 1
      ? { isSuccess: true, value: null }
      : { isSuccess: false, reason: ANALYSIS_RECORDER_ERRORS.unavailable };
  } catch {
    return { isSuccess: false, reason: ANALYSIS_RECORDER_ERRORS.unavailable };
  }
}
