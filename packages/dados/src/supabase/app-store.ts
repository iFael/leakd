import type { Result } from "@leakd/motor";

import type { MonitoredApp } from "../contract/records";
import type { AppStore, NewApp } from "../contract/stores";
import type { LeakdClient } from "./leakd-client";
import type { AppRow } from "./rows";
import { toMonitoredApp } from "./to-records";

const APP_COLUMNS =
  "id, owner_id, name, address, is_monitored, created_at, ownership_token, ownership_method, ownership_verified_at";

export const APP_ERRORS = {
  notFound: "O app não foi encontrado.",
  unavailable: "Não foi possível falar com o banco agora.",
} as const;

interface AppAnswer {
  readonly data: AppRow | null;
  readonly error: unknown;
}

function toAppResult(answer: AppAnswer): Result<MonitoredApp> {
  if (answer.error !== null) {
    return { isSuccess: false, reason: APP_ERRORS.unavailable };
  }
  if (answer.data === null) {
    return { isSuccess: false, reason: APP_ERRORS.notFound };
  }
  return { isSuccess: true, value: toMonitoredApp(answer.data) };
}

async function listApps(client: LeakdClient): Promise<Result<readonly MonitoredApp[]>> {
  const { data, error } = await client
    .from("apps")
    .select(APP_COLUMNS)
    .order("created_at", { ascending: false });
  if (error !== null) {
    return { isSuccess: false, reason: APP_ERRORS.unavailable };
  }
  return { isSuccess: true, value: data.map(toMonitoredApp) };
}

async function getApp(client: LeakdClient, appId: string): Promise<Result<MonitoredApp>> {
  const answer = await client.from("apps").select(APP_COLUMNS).eq("id", appId).maybeSingle();
  return toAppResult(answer);
}

async function addApp(client: LeakdClient, app: NewApp): Promise<Result<MonitoredApp>> {
  const answer = await client
    .from("apps")
    .insert({ name: app.name, address: app.address })
    .select(APP_COLUMNS)
    .maybeSingle();
  return toAppResult(answer);
}

async function setMonitoring(
  client: LeakdClient,
  appId: string,
  isMonitored: boolean,
): Promise<Result<MonitoredApp>> {
  const answer = await client
    .from("apps")
    .update({ is_monitored: isMonitored })
    .eq("id", appId)
    .select(APP_COLUMNS)
    .maybeSingle();
  return toAppResult(answer);
}

async function removeApp(client: LeakdClient, appId: string): Promise<Result<null>> {
  const { error } = await client.from("apps").delete().eq("id", appId);
  if (error !== null) {
    return { isSuccess: false, reason: APP_ERRORS.unavailable };
  }
  return { isSuccess: true, value: null };
}

async function listSourceKinds(
  client: LeakdClient,
): Promise<Result<readonly { readonly appId: string; readonly kind: string }[]>> {
  const { data, error } = await client.from("app_sources").select("app_id, kind");
  if (error !== null) return { isSuccess: false, reason: APP_ERRORS.unavailable };
  return { isSuccess: true, value: data.map((row) => ({ appId: row.app_id, kind: row.kind })) };
}

/** Os apps de quem entrou, guardados no Supabase. A trava do banco esconde os dos outros. */
export function createAppStore(client: LeakdClient): AppStore {
  return {
    listApps: () => listApps(client),
    listSourceKinds: () => listSourceKinds(client),
    getApp: (appId) => getApp(client, appId),
    addApp: (app) => addApp(client, app),
    setMonitoring: (appId, isMonitored) => setMonitoring(client, appId, isMonitored),
    removeApp: (appId) => removeApp(client, appId),
  };
}
