import type { OwnershipMethod, Result } from "@leakd/motor";

import type { MotorDatabase, MotorRow } from "./motor-database";

/** De quanto em quanto tempo o vigia analisa de novo cada app vigiado. */
export const MONITOR_INTERVAL_DAYS = 7;

/** Um app vigiado cuja análise semanal venceu. */
export interface DueApp {
  readonly id: string;
  readonly ownerId: string;
  readonly name: string;
  readonly address: string;
  readonly ownership: { readonly token: string; readonly method: OwnershipMethod | null };
}

/** Um app vigiado com código ligado, e a versão do código que o Leakd já conferiu. */
export interface WatchedCodeApp extends DueApp {
  readonly checkedVersion: string | null;
}

/** Para quem e como avisar. O e-mail só vem para dono de app provado e vigiado. */
export interface OwnerContact {
  readonly email: string;
  readonly displayName: string;
  readonly wantsNewProblemEmail: boolean;
}

/** Um app no resumo semanal: o nome e a última nota. */
export interface SummaryApp {
  readonly name: string;
  readonly score: number | null;
  readonly analysisId: string | null;
}

export interface SummaryRecipient extends Omit<OwnerContact, "wantsNewProblemEmail"> {
  readonly ownerId: string;
  readonly apps: readonly SummaryApp[];
}

/** O que o vigia lê e grava no banco, com o acesso próprio do motor. */
export interface MonitorDesk {
  listDueApps(limit: number): Promise<Result<readonly DueApp[]>>;
  /** Os apps vigiados, provados e com código ligado, sem análise rodando agora. */
  listWatchedCode(limit: number): Promise<Result<readonly WatchedCodeApp[]>>;
  /** Guarda a versão do código que acabou de ser conferida. */
  saveCheckedVersion(appId: string, version: string): Promise<Result<null>>;
  getOwnerContact(ownerId: string): Promise<Result<OwnerContact | null>>;
  /** Os problemas de uma análise que terminou, como o motor gravou. */
  getFindings(analysisId: string): Promise<Result<readonly unknown[] | null>>;
  /** Os problemas da análise terminada anterior a esta, para achar o que é novo. */
  getPreviousFindings(
    appId: string,
    analysisId: string,
  ): Promise<Result<readonly unknown[] | null>>;
  listSummaryRecipients(): Promise<Result<readonly SummaryRecipient[]>>;
  markSummarySent(ownerId: string): Promise<Result<null>>;
  /** Apaga os registros do sistema com mais de 30 dias. */
  pruneEvents(): Promise<Result<number>>;
  countErrorsSince(hours: number): Promise<Result<number>>;
}

export const MONITOR_DESK_ERROR = "Não foi possível falar com o banco agora.";

// Vence quando a última análise do vigia tem mais de 7 dias, e nunca com uma rodando.
const DUE_APPS = `select apps.id, apps.owner_id, apps.name, apps.address,
    apps.ownership_token, apps.ownership_method
  from public.apps
  where apps.is_monitored and apps.ownership_verified_at is not null
    and not exists (
      select 1 from public.analyses
      where analyses.app_id = apps.id
        and (analyses.status = 'scanning'
          or (analyses.requested_by = 'monitor'
            and analyses.started_at > now() - interval '${String(MONITOR_INTERVAL_DAYS)} days'))
    )
  order by (select max(started_at) from public.analyses where analyses.app_id = apps.id) nulls first
  limit $1::integer`;

const WATCHED_CODE = `select apps.id, apps.owner_id, apps.name, apps.address,
    apps.ownership_token, apps.ownership_method, app_sources.checked_version
  from public.apps
  join public.app_sources on app_sources.app_id = apps.id and app_sources.kind = 'code'
  where apps.is_monitored and apps.ownership_verified_at is not null
    and not exists (
      select 1 from public.analyses
      where analyses.app_id = apps.id and analyses.status = 'scanning'
    )
  order by apps.id
  limit $1::integer`;

const SAVE_CHECKED_VERSION = `update public.app_sources set checked_version = $2
  where app_id = $1 and kind = 'code'`;

const OWNER_CONTACT = `select public.monitored_owner_email(id) as email, display_name,
    alert_new_problem_email
  from public.profiles where id = $1`;

const FINDINGS = `select findings from public.analyses where id = $1 and status = 'completed'`;

const PREVIOUS_FINDINGS = `select findings from public.analyses
  where app_id = $1 and id <> $2 and status = 'completed'
  order by started_at desc limit 1`;

// Quem pediu o resumo e ainda não recebeu nos últimos 6 dias, com a última nota de cada app.
const SUMMARY_ROWS = `select profiles.id as owner_id, profiles.display_name,
    public.monitored_owner_email(profiles.id) as email, apps.name,
    latest.score, latest.id as analysis_id
  from public.profiles
  join public.apps on apps.owner_id = profiles.id
    and apps.is_monitored and apps.ownership_verified_at is not null
  left join lateral (
    select analyses.id, analyses.score from public.analyses
    where analyses.app_id = apps.id and analyses.status = 'completed'
    order by analyses.started_at desc limit 1
  ) latest on true
  where profiles.alert_weekly_summary
    and (profiles.weekly_summary_sent_on is null
      or profiles.weekly_summary_sent_on < current_date - 6)
  order by profiles.id, apps.name`;

const MARK_SUMMARY_SENT = `update public.profiles set weekly_summary_sent_on = current_date
  where id = $1`;

const PRUNE_EVENTS = `select public.prune_system_events() as removed`;

const COUNT_ERRORS = `select count(*)::integer as total from public.system_events
  where level = 'error' and occurred_at > now() - make_interval(hours => $1::integer)`;

export function createMonitorDesk(database: MotorDatabase): MonitorDesk {
  const rows = (statement: string, values: readonly (string | null)[]) =>
    attempt(() => database.queryRows(statement, values));
  return {
    listDueApps: async (limit) =>
      mapRows(await rows(DUE_APPS, [String(limit)]), (found) => found.flatMap(toDueApp)),
    listWatchedCode: async (limit) =>
      mapRows(await rows(WATCHED_CODE, [String(limit)]), (found) => found.flatMap(toWatchedCode)),
    saveCheckedVersion: async (appId, version) =>
      mapRows(
        await attempt(() => database.execute(SAVE_CHECKED_VERSION, [appId, version])),
        () => null,
      ),
    getOwnerContact: async (ownerId) =>
      mapRows(await rows(OWNER_CONTACT, [ownerId]), ([row]) => toContact(row)),
    getFindings: async (analysisId) =>
      mapRows(await rows(FINDINGS, [analysisId]), ([row]) => toFindings(row)),
    getPreviousFindings: async (appId, analysisId) =>
      mapRows(await rows(PREVIOUS_FINDINGS, [appId, analysisId]), ([row]) => toFindings(row)),
    listSummaryRecipients: async () => mapRows(await rows(SUMMARY_ROWS, []), toRecipients),
    markSummarySent: async (ownerId) =>
      mapRows(await attempt(() => database.execute(MARK_SUMMARY_SENT, [ownerId])), () => null),
    pruneEvents: async () =>
      mapRows(await rows(PRUNE_EVENTS, []), ([row]) => Number(row?.removed ?? 0)),
    countErrorsSince: async (hours) =>
      mapRows(await rows(COUNT_ERRORS, [String(hours)]), ([row]) => Number(row?.total ?? 0)),
  };
}

async function attempt<T>(run: () => Promise<T>): Promise<Result<T>> {
  try {
    return { isSuccess: true, value: await run() };
  } catch {
    return { isSuccess: false, reason: MONITOR_DESK_ERROR };
  }
}

function mapRows<T, U>(result: Result<T>, map: (value: T) => U): Result<U> {
  return result.isSuccess ? { isSuccess: true, value: map(result.value) } : result;
}

const OWNERSHIP_METHODS: readonly OwnershipMethod[] = ["meta-tag", "dns-txt"];

function text(row: MotorRow | undefined, key: string): string | undefined {
  const value = row?.[key];
  return typeof value === "string" ? value : undefined;
}

function toDueApp(row: MotorRow): DueApp[] {
  const id = text(row, "id");
  const ownerId = text(row, "owner_id");
  const name = text(row, "name");
  const address = text(row, "address");
  const token = text(row, "ownership_token");
  const method = OWNERSHIP_METHODS.find((known) => known === row.ownership_method) ?? null;
  if (!id || !ownerId || !name || !address || !token) return [];
  return [{ id, ownerId, name, address, ownership: { token, method } }];
}

function toWatchedCode(row: MotorRow): WatchedCodeApp[] {
  return toDueApp(row).map((app) => ({
    ...app,
    checkedVersion: text(row, "checked_version") ?? null,
  }));
}

function toContact(row: MotorRow | undefined): OwnerContact | null {
  const email = text(row, "email");
  if (email === undefined) return null;
  return {
    email,
    displayName: text(row, "display_name") ?? "",
    wantsNewProblemEmail: row?.alert_new_problem_email === true,
  };
}

function toFindings(row: MotorRow | undefined): readonly unknown[] | null {
  const findings = row?.findings;
  return Array.isArray(findings) ? (findings as readonly unknown[]) : null;
}

function toRecipients(found: readonly MotorRow[]): SummaryRecipient[] {
  const byOwner = new Map<string, SummaryRecipient>();
  for (const row of found) {
    const [ownerId, email, name] = [text(row, "owner_id"), text(row, "email"), text(row, "name")];
    if (!ownerId || !email || !name) continue;
    const current = byOwner.get(ownerId) ?? {
      ownerId,
      email,
      displayName: text(row, "display_name") ?? "",
      apps: [],
    };
    const score = typeof row.score === "number" ? row.score : null;
    const app = { name, score, analysisId: text(row, "analysis_id") ?? null };
    byOwner.set(ownerId, { ...current, apps: [...current.apps, app] });
  }
  return [...byOwner.values()];
}
