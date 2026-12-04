import type {
  AuthorizationCallback,
  ConnectionGrant,
  ConnectorResult,
} from "../contract/connector";
import { readList, readString } from "../http/api-fields";
import { codeChallengeFor, codeVerifierFor } from "./pkce";
import { callSupabase, requestTokens } from "./supabase-api";
import type { SupabaseContext } from "./supabase-context";
import type { SupabaseOAuthSettings } from "./supabase-settings";
import { SUPABASE_API } from "./supabase-settings";

const AUTHORIZATION_CODE = /^[A-Za-z0-9._~-]{1,512}$/;
const UNNAMED_ORGANIZATION_LABEL = "Organização no Supabase";

/** Onde a pessoa autoriza o Leakd e escolhe a organização do Supabase. */
export function authorizeUrl(settings: SupabaseOAuthSettings, state: string): string {
  const query = new URLSearchParams({
    client_id: settings.clientId,
    response_type: "code",
    state,
    code_challenge: codeChallengeFor(codeVerifierFor(settings.clientSecret, state)),
    code_challenge_method: "S256",
  });
  if (settings.redirectUri !== null) query.set("redirect_uri", settings.redirectUri);
  return `${SUPABASE_API}/v1/oauth/authorize?${query.toString()}`;
}

/**
 * Troca o código da volta pelo acesso. O código é de uso único e só vale junto com a
 * prova feita na saída (PKCE), então uma volta copiada de outra pessoa não liga nada.
 * Guarda só o acesso de renovação, que o servidor criptografa.
 */
export async function completeAuthorization(
  context: SupabaseContext,
  callback: AuthorizationCallback,
): Promise<ConnectorResult<ConnectionGrant>> {
  const code = callback.get("code") ?? "";
  const state = callback.get("state") ?? "";
  const { redirectUri, clientSecret } = context.settings;
  if (redirectUri === null || state === "" || !AUTHORIZATION_CODE.test(code)) {
    return { isSuccess: false, reason: "authorization-refused" };
  }
  const tokens = await requestTokens(context, {
    grant_type: "authorization_code",
    code,
    redirect_uri: redirectUri,
    code_verifier: codeVerifierFor(clientSecret, state),
  });
  if (!tokens.isSuccess) return tokens;
  const organization = await readOrganization(context, tokens.value.accessToken);
  if (!organization.isSuccess) return organization;
  return {
    isSuccess: true,
    value: { ...organization.value, access: tokens.value.refreshToken },
  };
}

/** A organização que a pessoa liberou: o número dela e o nome que a pessoa reconhece. */
async function readOrganization(
  { http, signal }: SupabaseContext,
  accessToken: string,
): Promise<ConnectorResult<Omit<ConnectionGrant, "access">>> {
  const listed = await callSupabase(http, { accessToken, path: "/v1/organizations" }, signal);
  if (!listed.isSuccess) return listed;
  const [organization] = readList(listed.value);
  const id = readString(organization, "slug") ?? readString(organization, "id");
  if (id === undefined) return { isSuccess: false, reason: "unexpected-response" };
  const name = readString(organization, "name")?.trim();
  return {
    isSuccess: true,
    value: {
      externalAccountId: id.slice(0, 200),
      accountLabel:
        name === undefined || name === "" ? UNNAMED_ORGANIZATION_LABEL : name.slice(0, 200),
    },
  };
}
