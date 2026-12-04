import type { ConnectorResult } from "../contract/connector";
import { describeStatus, readString } from "../http/api-fields";
import type { PlatformHttp } from "../http/platform-http";
import { readJson } from "../http/platform-http";
import type { SupabaseContext, SupabaseTokens } from "./supabase-context";
import { SUPABASE_API } from "./supabase-settings";

/** Um pedido à API do Supabase, com o acesso de curta duração da conta ligada. */
export interface SupabaseCall {
  readonly accessToken: string;
  readonly path: string;
  /** Só a leitura do banco manda corpo: o texto da consulta, que roda no modo só leitura. */
  readonly body?: unknown;
}

/** Chama a API do Supabase em nome da pessoa e devolve o JSON, ou o motivo da falha. */
export async function callSupabase(
  http: PlatformHttp,
  call: SupabaseCall,
  signal: AbortSignal,
): Promise<ConnectorResult<unknown>> {
  const hasBody = call.body !== undefined;
  const answer = await http(
    {
      url: `${SUPABASE_API}${call.path}`,
      method: hasBody ? "POST" : "GET",
      headers: {
        accept: "application/json",
        authorization: `Bearer ${call.accessToken}`,
        ...(hasBody ? { "content-type": "application/json" } : {}),
      },
      ...(hasBody ? { body: JSON.stringify(call.body) } : {}),
    },
    signal,
  );
  if (!answer.isSuccess) return answer;
  const failure = describeStatus(answer.value.status);
  if (failure !== undefined) return { isSuccess: false, reason: failure };
  return { isSuccess: true, value: readJson(answer.value) ?? null };
}

/**
 * Pede acesso ao Supabase com o formulário que ele espera (código da volta ou renovação).
 * O app se apresenta com o par id e segredo, como pede o OAuth.
 */
export async function requestTokens(
  { settings, http, signal }: SupabaseContext,
  form: Readonly<Record<string, string>>,
): Promise<ConnectorResult<SupabaseTokens>> {
  const credentials = Buffer.from(`${settings.clientId}:${settings.clientSecret}`).toString(
    "base64",
  );
  const answer = await http(
    {
      url: `${SUPABASE_API}/v1/oauth/token`,
      method: "POST",
      headers: {
        accept: "application/json",
        authorization: `Basic ${credentials}`,
        "content-type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams(form).toString(),
    },
    signal,
  );
  if (!answer.isSuccess) return answer;
  const { status } = answer.value;
  // Código ou renovação que o Supabase não aceita: a ligação não vale (mais).
  if (status === 400 || status === 401 || status === 403) {
    return { isSuccess: false, reason: "authorization-refused" };
  }
  const failure = describeStatus(status);
  if (failure !== undefined) return { isSuccess: false, reason: failure };
  return toTokens(readJson(answer.value));
}

function toTokens(answer: unknown): ConnectorResult<SupabaseTokens> {
  const accessToken = readString(answer, "access_token");
  const refreshToken = readString(answer, "refresh_token");
  return accessToken === undefined || refreshToken === undefined
    ? { isSuccess: false, reason: "unexpected-response" }
    : { isSuccess: true, value: { accessToken, refreshToken } };
}
