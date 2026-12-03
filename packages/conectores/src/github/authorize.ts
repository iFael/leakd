import type {
  AuthorizationCallback,
  ConnectionGrant,
  ConnectorResult,
} from "../contract/connector";
import type { PlatformHttp } from "../http/platform-http";
import { readJson } from "../http/platform-http";
import { callGitHub, readList, readString } from "./github-api";
import type { GitHubAppSettings } from "./github-settings";
import { GITHUB_WEB } from "./github-settings";

const INSTALLATION_ID = /^[0-9]{1,20}$/;
const AUTHORIZATION_CODE = /^[A-Za-z0-9_-]{1,128}$/;

/** Onde a pessoa instala o app do Leakd e escolhe os repositórios. */
export function installationUrl(settings: GitHubAppSettings, state: string): string {
  const query = new URLSearchParams({ state });
  return `${GITHUB_WEB}/apps/${encodeURIComponent(settings.slug)}/installations/new?${query.toString()}`;
}

/**
 * Confere com o GitHub que a instalação que voltou é mesmo da pessoa: com o acesso dela
 * (de uso único), pede a lista das instalações que ela pode ver. Sem isso, alguém
 * poderia trocar o número da instalação na volta e ligar o repositório de outra pessoa.
 */
export async function completeInstallation(
  settings: GitHubAppSettings,
  http: PlatformHttp,
  callback: AuthorizationCallback,
  signal: AbortSignal,
): Promise<ConnectorResult<ConnectionGrant>> {
  const installationId = callback.get("installation_id") ?? "";
  const code = callback.get("code") ?? "";
  if (!INSTALLATION_ID.test(installationId) || !AUTHORIZATION_CODE.test(code)) {
    return { isSuccess: false, reason: "authorization-refused" };
  }
  const userToken = await exchangeCode(settings, http, code, signal);
  if (!userToken.isSuccess) return userToken;
  const found = await findInstallation(http, userToken.value, installationId, signal);
  // O acesso da pessoa só serviu para conferir: é devolvido ao GitHub na hora.
  await forgetUserToken(settings, http, userToken.value, signal);
  return found;
}

async function exchangeCode(
  settings: GitHubAppSettings,
  http: PlatformHttp,
  code: string,
  signal: AbortSignal,
): Promise<ConnectorResult<string>> {
  const answer = await http(
    {
      url: `${GITHUB_WEB}/login/oauth/access_token`,
      method: "POST",
      headers: { accept: "application/json", "content-type": "application/json" },
      body: JSON.stringify({
        client_id: settings.clientId,
        client_secret: settings.clientSecret,
        code,
      }),
    },
    signal,
  );
  if (!answer.isSuccess) return answer;
  const token = readString(readJson(answer.value), "access_token");
  return token === undefined
    ? { isSuccess: false, reason: "authorization-refused" }
    : { isSuccess: true, value: token };
}

async function findInstallation(
  http: PlatformHttp,
  userToken: string,
  installationId: string,
  signal: AbortSignal,
): Promise<ConnectorResult<ConnectionGrant>> {
  const listed = await callGitHub(
    http,
    { path: "/user/installations?per_page=100", authorization: `Bearer ${userToken}` },
    signal,
  );
  if (!listed.isSuccess) return listed;
  const installation = readList(listed.value, "installations").find(
    (item) => readString(item, "id") === installationId,
  );
  const account =
    typeof installation === "object" && installation !== null && "account" in installation
      ? installation.account
      : undefined;
  const login = readString(account, "login");
  if (login === undefined) return { isSuccess: false, reason: "authorization-refused" };
  return {
    isSuccess: true,
    value: { externalAccountId: installationId, accountLabel: login, access: null },
  };
}

async function forgetUserToken(
  settings: GitHubAppSettings,
  http: PlatformHttp,
  userToken: string,
  signal: AbortSignal,
): Promise<void> {
  const basic = Buffer.from(`${settings.clientId}:${settings.clientSecret}`).toString("base64");
  await callGitHub(
    http,
    {
      path: `/applications/${encodeURIComponent(settings.clientId)}/token`,
      authorization: `Basic ${basic}`,
      method: "DELETE",
      body: { access_token: userToken },
    },
    signal,
  );
}
