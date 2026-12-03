import type {
  AuthorizationCallback,
  ConnectionGrant,
  ConnectorResult,
} from "../contract/connector";
import { readString } from "../http/api-fields";
import { callVercel, requestToken } from "./vercel-api";
import type { VercelAccess, VercelContext } from "./vercel-context";
import type { VercelIntegrationSettings } from "./vercel-settings";
import { VERCEL_WEB } from "./vercel-settings";

const CONFIGURATION_ID = /^icfg_[A-Za-z0-9]{1,64}$/;
const AUTHORIZATION_CODE = /^[A-Za-z0-9_-]{1,256}$/;
const PERSONAL_ACCOUNT_LABEL = "Conta pessoal";
const UNNAMED_TEAM_LABEL = "Time na Vercel";

/** Onde a pessoa instala a integração do Leakd e escolhe os projetos. */
export function integrationUrl(settings: VercelIntegrationSettings, state: string): string {
  const query = new URLSearchParams({ state });
  return `${VERCEL_WEB}/integrations/${encodeURIComponent(settings.slug)}/new?${query.toString()}`;
}

/**
 * Confere com a Vercel que a instalação que voltou é mesmo da pessoa: o código da volta
 * (de uso único) só vale para a instalação que ela acabou de fazer. Se o número da
 * instalação na volta for outro, alguém tentou trocar, e a ligação é recusada.
 */
export async function completeIntegration(
  context: VercelContext,
  callback: AuthorizationCallback,
): Promise<ConnectorResult<ConnectionGrant>> {
  const configurationId = callback.get("configurationId") ?? "";
  const code = callback.get("code") ?? "";
  const { redirectUri } = context.settings;
  if (
    redirectUri === null ||
    !CONFIGURATION_ID.test(configurationId) ||
    !AUTHORIZATION_CODE.test(code)
  ) {
    return { isSuccess: false, reason: "authorization-refused" };
  }
  const exchanged = await exchangeCode(context, { code, redirectUri });
  if (!exchanged.isSuccess) return exchanged;
  if (readString(exchanged.value, "installation_id") !== configurationId) {
    return { isSuccess: false, reason: "authorization-refused" };
  }
  const access = toAccess(exchanged.value);
  if (access === undefined) return { isSuccess: false, reason: "unexpected-response" };
  return {
    isSuccess: true,
    value: {
      externalAccountId: configurationId,
      accountLabel: await readAccountLabel(context, access),
      access: null,
    },
  };
}

function exchangeCode(
  { settings, http, signal }: VercelContext,
  { code, redirectUri }: { readonly code: string; readonly redirectUri: string },
): Promise<ConnectorResult<unknown>> {
  return requestToken(
    http,
    {
      client_id: settings.clientId,
      client_secret: settings.clientSecret,
      code,
      redirect_uri: redirectUri,
    },
    signal,
  );
}

/** O acesso que a Vercel devolveu, com o time da instalação. */
export function toAccess(answer: unknown): VercelAccess | undefined {
  const token = readString(answer, "access_token");
  if (token === undefined) return undefined;
  return { token, teamId: readString(answer, "team_id") ?? null };
}

/** O nome do time, como a pessoa reconhece. Sem conseguir ler, um nome genérico basta. */
async function readAccountLabel(
  { http, signal }: VercelContext,
  access: VercelAccess,
): Promise<string> {
  if (access.teamId === null) return PERSONAL_ACCOUNT_LABEL;
  const team = await callVercel(
    http,
    { access: { ...access, teamId: null }, path: `/v2/teams/${encodeURIComponent(access.teamId)}` },
    signal,
  );
  const name = team.isSuccess ? readString(team.value, "name")?.trim() : undefined;
  return name === undefined || name === "" ? UNNAMED_TEAM_LABEL : name.slice(0, 200);
}
