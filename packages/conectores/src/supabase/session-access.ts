import type { ConnectorResult } from "../contract/connector";
import { requestTokens } from "./supabase-api";
import type { SupabaseContext, SupabaseTokens } from "./supabase-context";
import { SUPABASE_API } from "./supabase-settings";

/**
 * Troca o acesso de renovação guardado por um acesso novo, de curta duração. O Supabase
 * pode devolver um acesso de renovação novo junto: o antigo para de valer. Renovação
 * recusada é acesso tirado pela pessoa.
 */
export async function renewAccess(
  context: SupabaseContext,
  refreshToken: string,
): Promise<ConnectorResult<SupabaseTokens>> {
  const tokens = await requestTokens(context, {
    grant_type: "refresh_token",
    refresh_token: refreshToken,
  });
  if (tokens.isSuccess || tokens.reason !== "authorization-refused") return tokens;
  return { isSuccess: false, reason: "access-revoked" };
}

/** Tira o acesso do Leakd na organização: o acesso de renovação deixa de valer. */
export async function revokeAccess(
  { settings, http, signal }: SupabaseContext,
  refreshToken: string,
): Promise<ConnectorResult<null>> {
  const answer = await http(
    {
      url: `${SUPABASE_API}/v1/oauth/revoke`,
      method: "POST",
      headers: { accept: "application/json", "content-type": "application/json" },
      body: JSON.stringify({
        client_id: settings.clientId,
        client_secret: settings.clientSecret,
        refresh_token: refreshToken,
      }),
    },
    signal,
  );
  if (!answer.isSuccess) return answer;
  const { status } = answer.value;
  if (status >= 200 && status < 300) return { isSuccess: true, value: null };
  // Acesso que o Supabase já não reconhece foi tirado antes, pela pessoa.
  if (status === 400 || status === 401 || status === 404) {
    return { isSuccess: false, reason: "access-revoked" };
  }
  return {
    isSuccess: false,
    reason: status >= 500 ? "platform-unavailable" : "unexpected-response",
  };
}
