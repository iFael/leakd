import type { ConnectorResult } from "../contract/connector";
import { callVercel, requestToken } from "./vercel-api";
import { toAccess } from "./authorize";
import type { VercelAccess, VercelContext } from "./vercel-context";

/**
 * Pede à Vercel o acesso de 1 hora de uma instalação. Ele é criado a cada uso e nunca
 * é guardado. Instalação removida pela pessoa volta "access-revoked".
 */
export async function createInstallationAccess(
  { settings, http, signal }: VercelContext,
  configurationId: string,
): Promise<ConnectorResult<VercelAccess>> {
  const answer = await requestToken(
    http,
    {
      grant_type: "client_credentials",
      installation_id: configurationId,
      client_id: settings.clientId,
      client_secret: settings.clientSecret,
    },
    signal,
  );
  if (!answer.isSuccess) return withRevokedWhenGone(answer);
  const access = toAccess(answer.value);
  return access === undefined
    ? { isSuccess: false, reason: "unexpected-response" }
    : { isSuccess: true, value: access };
}

/** Remove a integração do Leakd da conta da pessoa na Vercel. */
export async function removeInstallation(
  context: VercelContext,
  configurationId: string,
): Promise<ConnectorResult<null>> {
  const access = await createInstallationAccess(context, configurationId);
  if (!access.isSuccess) return access;
  const removed = await callVercel(
    context.http,
    {
      access: access.value,
      path: `/v1/integrations/configuration/${encodeURIComponent(configurationId)}`,
      method: "DELETE",
    },
    context.signal,
  );
  if (removed.isSuccess) return { isSuccess: true, value: null };
  // Sem permissão para remover não é acesso tirado: a pessoa precisa remover na Vercel.
  return removed.reason === "project-not-found"
    ? { isSuccess: false, reason: "access-revoked" }
    : removed;
}

/** Instalação recusada ou que não existe mais é acesso já tirado pela pessoa. */
function withRevokedWhenGone<Value>(
  failure: ConnectorResult<Value> & { isSuccess: false },
): ConnectorResult<Value> {
  const isGone =
    failure.reason === "project-not-found" || failure.reason === "authorization-refused";
  return isGone ? { isSuccess: false, reason: "access-revoked" } : failure;
}
