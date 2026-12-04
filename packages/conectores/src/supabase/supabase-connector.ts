import type { Connector, PlatformSession } from "../contract/connector";
import {
  createPlatformHttp,
  DEFAULT_MAXIMUM_BYTES,
  DEFAULT_TIME_LIMIT_MS,
} from "../http/platform-http";
import { authorizeUrl, completeAuthorization } from "./authorize";
import { listProjects } from "./list-projects";
import type { DatabaseReader } from "./read-database";
import { readDatabase, readDatabaseVersion } from "./read-database";
import { renewAccess, revokeAccess } from "./session-access";
import type { SupabaseContext } from "./supabase-context";
import type { SupabaseOAuthSettings } from "./supabase-settings";
import { SUPABASE_API } from "./supabase-settings";

export interface SupabaseConnectorOptions {
  readonly fetchPage?: typeof fetch;
}

/**
 * O conector do Supabase: lê as regras do banco dos projetos que a pessoa liberou, só
 * leitura, pelo usuário só de leitura do Supabase. Nunca lê o conteúdo das tabelas.
 */
export function createSupabaseConnector(
  settings: SupabaseOAuthSettings,
  options: SupabaseConnectorOptions = {},
): Connector<"supabase"> {
  const http = createPlatformHttp(
    {
      allowedOrigins: [SUPABASE_API],
      maximumBytes: DEFAULT_MAXIMUM_BYTES,
      timeLimitMs: DEFAULT_TIME_LIMIT_MS,
    },
    options.fetchPage,
  );
  const withSignal = (signal: AbortSignal): SupabaseContext => ({ settings, http, signal });
  return {
    id: "supabase",
    displayName: "Supabase",
    accessLevel: "read-only",
    authorizationUrl: (state) => authorizeUrl(settings, state),
    completeAuthorization: (callback, signal) =>
      completeAuthorization(withSignal(signal), callback),
    openSession: async (connection, signal) => {
      if (connection.access === null) return { isSuccess: false, reason: "access-revoked" };
      const tokens = await renewAccess(withSignal(signal), connection.access);
      if (!tokens.isSuccess) return tokens;
      const { accessToken, refreshToken } = tokens.value;
      const renewed = refreshToken === connection.access ? null : refreshToken;
      return { isSuccess: true, value: createSession({ http, accessToken, signal }, renewed) };
    },
    disconnect: (connection, signal) =>
      connection.access === null
        ? Promise.resolve({ isSuccess: false, reason: "access-revoked" })
        : revokeAccess(withSignal(signal), connection.access),
  };
}

function createSession(
  reader: DatabaseReader,
  renewedAccess: string | null,
): PlatformSession<"supabase"> {
  return {
    renewedAccess,
    listProjects: () => listProjects(reader.http, reader.accessToken, reader.signal),
    read: (projectRef) => readDatabase(reader, projectRef),
    currentVersion: (projectRef) => readDatabaseVersion(reader, projectRef),
  };
}
