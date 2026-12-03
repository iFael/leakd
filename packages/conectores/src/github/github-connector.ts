import type { Connector, PlatformSession } from "../contract/connector";
import type { CodeLimits } from "../code/read-tarball";
import { DEFAULT_CODE_LIMITS } from "../code/read-tarball";
import type { PlatformHttp } from "../http/platform-http";
import {
  createPlatformHttp,
  DEFAULT_MAXIMUM_BYTES,
  DEFAULT_TIME_LIMIT_MS,
} from "../http/platform-http";
import { completeInstallation, installationUrl } from "./authorize";
import type { GitHubAppSettings } from "./github-settings";
import { GITHUB_API, GITHUB_CODELOAD, GITHUB_WEB } from "./github-settings";
import { createInstallationAccess, removeInstallation } from "./installation-access";
import { listRepositories } from "./list-repositories";
import type { RepositoryHttp } from "./read-repository";
import { readRepository } from "./read-repository";

/** O código compactado que o Leakd aceita baixar. Maior que isso, "não deu para verificar". */
const MAXIMUM_DOWNLOAD_BYTES = 50 * 1024 * 1024;
const DOWNLOAD_TIME_LIMIT_MS = 60_000;

export interface GitHubConnectorOptions {
  readonly limits?: CodeLimits;
  readonly fetchPage?: typeof fetch;
}

/** O conector do GitHub: lê o código dos repositórios que a pessoa escolheu, só leitura. */
export function createGitHubConnector(
  settings: GitHubAppSettings,
  options: GitHubConnectorOptions = {},
): Connector<"github"> {
  const http = createGitHubHttp(options.fetchPage);
  const limits = options.limits ?? DEFAULT_CODE_LIMITS;
  return {
    id: "github",
    displayName: "GitHub",
    accessLevel: "read-only",
    authorizationUrl: (state) => installationUrl(settings, state),
    completeAuthorization: (callback, signal) =>
      completeInstallation(settings, http.api, callback, signal),
    openSession: async (connection, signal) => {
      const access = await createInstallationAccess(
        settings,
        http.api,
        connection.externalAccountId,
        signal,
      );
      if (!access.isSuccess) return access;
      return { isSuccess: true, value: createSession(http, access.value, limits, signal) };
    },
    disconnect: (connection, signal) =>
      removeInstallation(settings, http.api, connection.externalAccountId, signal),
  };
}

function createSession(
  http: RepositoryHttp,
  token: string,
  limits: CodeLimits,
  signal: AbortSignal,
): PlatformSession<"github"> {
  return {
    renewedAccess: null,
    listProjects: () => listRepositories(http.api, token, signal),
    read: (repositoryId) => readRepository(http, token, repositoryId, limits, signal),
  };
}

function createGitHubHttp(fetchPage: typeof fetch = fetch): RepositoryHttp & { api: PlatformHttp } {
  return {
    api: createPlatformHttp(
      {
        allowedOrigins: [GITHUB_WEB, GITHUB_API],
        maximumBytes: DEFAULT_MAXIMUM_BYTES,
        timeLimitMs: DEFAULT_TIME_LIMIT_MS,
      },
      fetchPage,
    ),
    download: createPlatformHttp(
      {
        allowedOrigins: [GITHUB_API, GITHUB_CODELOAD],
        maximumBytes: MAXIMUM_DOWNLOAD_BYTES,
        timeLimitMs: DOWNLOAD_TIME_LIMIT_MS,
      },
      fetchPage,
    ),
  };
}
