import type {
  AuthorizationCallback,
  ConnectionGrant,
  ConnectorResult,
} from "../contract/connector";
import { readJson } from "../http/platform-http";
import { readList, readString } from "../http/api-fields";
import { callGitHub } from "./github-api";
import type { GitHubContext } from "./github-context";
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
  context: GitHubContext,
  callback: AuthorizationCallback,
): Promise<ConnectorResult<ConnectionGrant>> {
  const installationId = callback.get("installation_id") ?? "";
  const code = callback.get("code") ?? "";
  const { clientSecret } = context.settings;
  if (
    clientSecret === null ||
    !INSTALLATION_ID.test(installationId) ||
    !AUTHORIZATION_CODE.test(code)
  ) {
    return { isSuccess: false, reason: "authorization-refused" };
  }
  const userToken = await exchangeCode(context, { code, clientSecret });
  if (!userToken.isSuccess) return userToken;
  const found = await findInstallation(context, userToken.value, installationId);
  // O acesso da pessoa só serviu para conferir: é devolvido ao GitHub na hora.
  await forgetUserToken(context, { userToken: userToken.value, clientSecret });
  return found;
}

async function exchangeCode(
  { settings, http, signal }: GitHubContext,
  { code, clientSecret }: { readonly code: string; readonly clientSecret: string },
): Promise<ConnectorResult<string>> {
  const answer = await http.api(
    {
      url: `${GITHUB_WEB}/login/oauth/access_token`,
      method: "POST",
      headers: { accept: "application/json", "content-type": "application/json" },
      body: JSON.stringify({
        client_id: settings.clientId,
        client_secret: clientSecret,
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
  { http, signal }: GitHubContext,
  userToken: string,
  installationId: string,
): Promise<ConnectorResult<ConnectionGrant>> {
  const listed = await callGitHub(
    http.api,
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
  { settings, http, signal }: GitHubContext,
  { userToken, clientSecret }: { readonly userToken: string; readonly clientSecret: string },
): Promise<void> {
  const basic = Buffer.from(`${settings.clientId}:${clientSecret}`).toString("base64");
  await callGitHub(
    http.api,
    {
      path: `/applications/${encodeURIComponent(settings.clientId)}/token`,
      authorization: `Basic ${basic}`,
      method: "DELETE",
      body: { access_token: userToken },
    },
    signal,
  );
}
