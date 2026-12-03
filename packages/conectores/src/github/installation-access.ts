import type { ConnectorResult } from "../contract/connector";
import type { PlatformHttp } from "../http/platform-http";
import { createAppJwt } from "./app-jwt";
import { callGitHub, readString } from "./github-api";
import type { GitHubAppSettings } from "./github-settings";
import { READ_ONLY_PERMISSIONS } from "./github-settings";

/**
 * Pede ao GitHub o acesso de 1 hora de uma instalação, só com leitura. Ele é criado a
 * cada análise e nunca é guardado. Instalação removida pela pessoa volta "access-revoked".
 */
export async function createInstallationAccess(
  settings: GitHubAppSettings,
  http: PlatformHttp,
  installationId: string,
  signal: AbortSignal,
): Promise<ConnectorResult<string>> {
  const created = await callGitHub(
    http,
    {
      path: `/app/installations/${encodeURIComponent(installationId)}/access_tokens`,
      authorization: `Bearer ${appJwt(settings)}`,
      method: "POST",
      body: { permissions: READ_ONLY_PERMISSIONS },
    },
    signal,
  );
  if (!created.isSuccess) return withRevokedWhenGone(created);
  const token = readString(created.value, "token");
  return token === undefined
    ? { isSuccess: false, reason: "unexpected-response" }
    : { isSuccess: true, value: token };
}

/** Remove o app do Leakd da conta da pessoa no GitHub. */
export async function removeInstallation(
  settings: GitHubAppSettings,
  http: PlatformHttp,
  installationId: string,
  signal: AbortSignal,
): Promise<ConnectorResult<null>> {
  const removed = await callGitHub(
    http,
    {
      path: `/app/installations/${encodeURIComponent(installationId)}`,
      authorization: `Bearer ${appJwt(settings)}`,
      method: "DELETE",
    },
    signal,
  );
  return removed.isSuccess ? { isSuccess: true, value: null } : withRevokedWhenGone(removed);
}

function appJwt(settings: GitHubAppSettings): string {
  return createAppJwt(settings.clientId, settings.privateKey, new Date());
}

/** Instalação que não existe mais é acesso já tirado, não projeto sumido. */
function withRevokedWhenGone<Value>(
  failure: ConnectorResult<Value> & { isSuccess: false },
): ConnectorResult<Value> {
  return failure.reason === "project-not-found"
    ? { isSuccess: false, reason: "access-revoked" }
    : failure;
}
