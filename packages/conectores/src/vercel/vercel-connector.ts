import type { Connector, PlatformSession } from "../contract/connector";
import {
  createPlatformHttp,
  DEFAULT_MAXIMUM_BYTES,
  DEFAULT_TIME_LIMIT_MS,
} from "../http/platform-http";
import { completeIntegration, integrationUrl } from "./authorize";
import { createInstallationAccess, removeInstallation } from "./installation-access";
import { listProjects } from "./list-projects";
import type { ProjectReader } from "./read-project";
import { readProject, readProjectVersion } from "./read-project";
import type { VercelContext } from "./vercel-context";
import type { VercelIntegrationSettings } from "./vercel-settings";
import { VERCEL_API, VERCEL_WEB } from "./vercel-settings";

export interface VercelConnectorOptions {
  readonly fetchPage?: typeof fetch;
}

/**
 * O conector da Vercel: lê as configurações dos projetos que a pessoa escolheu, só
 * leitura. Nunca lê as variáveis de ambiente: a Vercel só as libera junto com escrita.
 */
export function createVercelConnector(
  settings: VercelIntegrationSettings,
  options: VercelConnectorOptions = {},
): Connector<"vercel"> {
  const http = createPlatformHttp(
    {
      allowedOrigins: [VERCEL_WEB, VERCEL_API],
      maximumBytes: DEFAULT_MAXIMUM_BYTES,
      timeLimitMs: DEFAULT_TIME_LIMIT_MS,
    },
    options.fetchPage,
  );
  const withSignal = (signal: AbortSignal): VercelContext => ({ settings, http, signal });
  return {
    id: "vercel",
    displayName: "Vercel",
    accessLevel: "read-only",
    authorizationUrl: (state) => integrationUrl(settings, state),
    completeAuthorization: (callback, signal) => completeIntegration(withSignal(signal), callback),
    openSession: async (connection, signal) => {
      const access = await createInstallationAccess(
        withSignal(signal),
        connection.externalAccountId,
      );
      if (!access.isSuccess) return access;
      return { isSuccess: true, value: createSession({ http, access: access.value, signal }) };
    },
    disconnect: (connection, signal) =>
      removeInstallation(withSignal(signal), connection.externalAccountId),
  };
}

function createSession(reader: ProjectReader): PlatformSession<"vercel"> {
  return {
    renewedAccess: null,
    listProjects: () => listProjects(reader.http, reader.access, reader.signal),
    read: (projectId) => readProject(reader, projectId),
    currentVersion: (projectId) => readProjectVersion(reader, projectId),
  };
}
