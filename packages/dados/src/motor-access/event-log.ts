import type { MotorDatabase } from "./motor-database";

/** De onde veio o registro: o site ou o vigia semanal. */
export type EventSource = "web" | "monitor";

export type EventLevel = "info" | "warn" | "error";

/** Detalhes curtos: ids sorteados, contagens e palavras de motivo. Nunca texto livre. */
export type EventDetails = Readonly<Record<string, string | number | boolean>>;

/** Um evento do sistema. Nunca leva dado pessoal nem endereço de app. */
export interface SystemEvent {
  readonly level: EventLevel;
  /** O que aconteceu, ex.: "analysis.finished". */
  readonly event: string;
  /** Como terminou, ex.: "completed", "access-blocked". */
  readonly outcome?: string;
  readonly durationMs?: number;
  readonly details?: EventDetails;
}

/** Registra os eventos do sistema. Nunca falha: registrar não pode derrubar o que está sendo registrado. */
export interface EventLog {
  record(event: SystemEvent): Promise<void>;
}

const EVENT_NAME = /^[a-z][a-z0-9-]*(\.[a-z][a-z0-9-]*){0,3}$/;
const MAXIMUM_EVENT_LENGTH = 60;
const OUTCOME = /^[a-z][a-z0-9-]{0,39}$/;
const DETAIL_KEY = /^[a-zA-Z][a-zA-Z0-9]{0,39}$/;
/** Um valor de texto só passa se for um id sorteado ou uma palavra de motivo. */
const SAFE_TEXT =
  /^(?:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}|[a-z][a-z0-9-]{0,39})$/;
const MAXIMUM_DETAILS = 12;
const MAXIMUM_DURATION_MS = 86_400_000;
const UNSAFE_VALUE = "unsafe-value";

// Os detalhes vão como texto e o banco converte (veja analysis-recorder.ts).
const INSERT_EVENT = `insert into public.system_events
  (source, level, event, outcome, duration_ms, details)
  values ($1, $2, $3, $4, $5::integer, $6::text::jsonb)`;

/** Linha no formato que o banco guarda, já conferida. */
export interface EventRow {
  readonly source: EventSource;
  readonly level: EventLevel;
  readonly event: string;
  readonly outcome: string | null;
  readonly durationMs: number | null;
  readonly details: EventDetails;
}

/**
 * Confere e limpa o evento antes de guardar. Nome fora do padrão vira
 * "invalid-event"; texto que não é id nem palavra de motivo vira "unsafe-value".
 */
export function toEventRow(source: EventSource, event: SystemEvent): EventRow {
  const isNameValid = EVENT_NAME.test(event.event) && event.event.length <= MAXIMUM_EVENT_LENGTH;
  return {
    source,
    level: event.level,
    event: isNameValid ? event.event : "invalid-event",
    outcome: event.outcome !== undefined && OUTCOME.test(event.outcome) ? event.outcome : null,
    durationMs: toDuration(event.durationMs),
    details: cleanDetails(event.details ?? {}),
  };
}

function toDuration(durationMs: number | undefined): number | null {
  if (durationMs === undefined || !Number.isFinite(durationMs)) return null;
  return Math.min(Math.max(Math.round(durationMs), 0), MAXIMUM_DURATION_MS);
}

function cleanDetails(details: EventDetails): EventDetails {
  const entries = Object.entries(details)
    .filter(([key]) => DETAIL_KEY.test(key))
    .slice(0, MAXIMUM_DETAILS)
    .map(([key, value]) => [key, cleanValue(value)] as const);
  return Object.fromEntries(entries);
}

function cleanValue(value: string | number | boolean): string | number | boolean {
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return Number.isFinite(value) ? value : UNSAFE_VALUE;
  return SAFE_TEXT.test(value) ? value : UNSAFE_VALUE;
}

export interface EventLogOptions {
  readonly source: EventSource;
  /** O banco do motor. Sem ele, os eventos só vão para a saída do servidor. */
  readonly database?: MotorDatabase | undefined;
  /** Escreve cada evento, já limpo, numa linha JSON (ex.: os registros da Vercel). */
  readonly echo?: (line: string) => void;
}

export function createEventLog({ source, database, echo }: EventLogOptions): EventLog {
  return {
    record: async (event) => {
      const row = toEventRow(source, event);
      echo?.(JSON.stringify({ at: new Date().toISOString(), ...row }));
      if (database === undefined) return;
      try {
        await database.execute(INSERT_EVENT, [
          row.source,
          row.level,
          row.event,
          row.outcome,
          row.durationMs === null ? null : String(row.durationMs),
          JSON.stringify(row.details),
        ]);
      } catch {
        echo?.(JSON.stringify({ source, level: "error", event: "event-log.write-failed" }));
      }
    },
  };
}
