import type { ConnectorResult } from "../contract/connector";
import { createAppJwt } from "./app-jwt";
import { readString } from "../http/api-fields";
import { callGitHub } from "./github-api";
import type { GitHubContext } from "./github-context";
import type { GitHubAppSettings } from "./github-settings";
import { READ_ONLY_PERMISSIONS } from "./github-settings";

/**
 * Pede ao GitHub o acesso de 1 hora de uma instalação, só com leitura. Ele é criado a
 * cada análise e nunca é guardado. Instalação removida pela pessoa volta "access-revoked".
 */
export async function createInstallationAccess(
  { settings, http, signal }: GitHubContext,
  installationId: string,
): Promise<ConnectorResult<string>> {
  const jwt = appJwt(settings);
  if (jwt === undefined) return { isSuccess: false, reason: "platform-unavailable" };
  const created = await callGitHub(
    http.api,
    {
      path: `/app/installations/${encodeURIComponent(installationId)}/access_tokens`,
      authorization: `Bearer ${jwt}`,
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
  { settings, http, signal }: GitHubContext,
  installationId: string,
): Promise<ConnectorResult<null>> {
  const jwt = appJwt(settings);
  if (jwt === undefined) return { isSuccess: false, reason: "platform-unavailable" };
  const removed = await callGitHub(
    http.api,
    {
      path: `/app/installations/${encodeURIComponent(installationId)}`,
      authorization: `Bearer ${jwt}`,
      method: "DELETE",
    },
    signal,
  );
  return removed.isSuccess ? { isSuccess: true, value: null } : withRevokedWhenGone(removed);
}

/** A assinatura do app. Nada se a chave não assina: a plataforma fica indisponível, sem derrubar a tela. */
function appJwt(settings: GitHubAppSettings): string | undefined {
  try {
    return createAppJwt(settings.clientId, settings.privateKey, new Date());
  } catch {
    return undefined;
  }
}

/** Instalação que não existe mais é acesso já tirado, não projeto sumido. */
function withRevokedWhenGone<Value>(
  failure: ConnectorResult<Value> & { isSuccess: false },
): ConnectorResult<Value> {
  return failure.reason === "project-not-found"
    ? { isSuccess: false, reason: "access-revoked" }
    : failure;
}
