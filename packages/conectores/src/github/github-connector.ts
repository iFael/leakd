import type { Connector, PlatformSession } from "../contract/connector";
import type { CodeLimits } from "../code/read-tarball";
import { DEFAULT_CODE_LIMITS } from "../code/read-tarball";
import {
  createPlatformHttp,
  DEFAULT_MAXIMUM_BYTES,
  DEFAULT_TIME_LIMIT_MS,
} from "../http/platform-http";
import { completeInstallation, installationUrl } from "./authorize";
import type { GitHubContext, GitHubHttp } from "./github-context";
import type { GitHubAppSettings } from "./github-settings";
import { GITHUB_API, GITHUB_CODELOAD, GITHUB_WEB } from "./github-settings";
import { createInstallationAccess, removeInstallation } from "./installation-access";
import { listRepositories } from "./list-repositories";
import type { RepositoryReader } from "./read-repository";
import { readCurrentVersion, readRepository } from "./read-repository";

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
  const withSignal = (signal: AbortSignal): GitHubContext => ({ settings, http, signal });
  return {
    id: "github",
    displayName: "GitHub",
    accessLevel: "read-only",
    authorizationUrl: (state) => installationUrl(settings, state),
    completeAuthorization: (callback, signal) => completeInstallation(withSignal(signal), callback),
    openSession: async (connection, signal) => {
      const access = await createInstallationAccess(
        withSignal(signal),
        connection.externalAccountId,
      );
      if (!access.isSuccess) return access;
      const reader: RepositoryReader = { http, token: access.value, limits, signal };
      return { isSuccess: true, value: createSession(reader) };
    },
    disconnect: (connection, signal) =>
      removeInstallation(withSignal(signal), connection.externalAccountId),
  };
}

function createSession(reader: RepositoryReader): PlatformSession<"github"> {
  return {
    renewedAccess: null,
    listProjects: () => listRepositories(reader.http.api, reader.token, reader.signal),
    read: (repositoryId) => readRepository(reader, repositoryId),
    currentVersion: (repositoryId) => readCurrentVersion(reader, repositoryId),
  };
}

function createGitHubHttp(fetchPage: typeof fetch = fetch): GitHubHttp {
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
