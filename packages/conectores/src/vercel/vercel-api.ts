import type { ConnectorResult } from "../contract/connector";
import { describeStatus } from "../http/api-fields";
import type { PlatformHttp, PlatformMethod } from "../http/platform-http";
import { readJson } from "../http/platform-http";
import type { VercelAccess } from "./vercel-context";
import { VERCEL_API } from "./vercel-settings";

/** Um pedido à API da Vercel, com o acesso da instalação. */
export interface VercelCall {
  readonly access: VercelAccess;
  readonly path: string;
  readonly query?: Readonly<Record<string, string>>;
  readonly method?: PlatformMethod;
}

/** Chama a API da Vercel em nome da instalação e devolve o JSON, ou o motivo da falha. */
export async function callVercel(
  http: PlatformHttp,
  call: VercelCall,
  signal: AbortSignal,
): Promise<ConnectorResult<unknown>> {
  const { access } = call;
  const query = new URLSearchParams(call.query);
  // Instalação feita num time: todo pedido diz o time, senão a Vercel procura na conta pessoal.
  if (access.teamId !== null) query.set("teamId", access.teamId);
  const search = query.size === 0 ? "" : `?${query.toString()}`;
  const answer = await http(
    {
      url: `${VERCEL_API}${call.path}${search}`,
      method: call.method ?? "GET",
      headers: { accept: "application/json", authorization: `Bearer ${access.token}` },
    },
    signal,
  );
  if (!answer.isSuccess) return answer;
  const failure = describeStatus(answer.value.status);
  if (failure !== undefined) return { isSuccess: false, reason: failure };
  return { isSuccess: true, value: readJson(answer.value) ?? null };
}

/** Pede um acesso à Vercel, mandando o formulário que a troca de acesso espera. */
export async function requestToken(
  http: PlatformHttp,
  form: Readonly<Record<string, string>>,
  signal: AbortSignal,
): Promise<ConnectorResult<unknown>> {
  const answer = await http(
    {
      url: `${VERCEL_API}/v2/oauth/access_token`,
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams(form).toString(),
    },
    signal,
  );
  if (!answer.isSuccess) return answer;
  const status = answer.value.status;
  // Código ou instalação que a Vercel não reconhece: a ligação não é da pessoa, ou já saiu.
  if (status === 400) return { isSuccess: false, reason: "authorization-refused" };
  const failure = describeStatus(status);
  if (failure !== undefined) return { isSuccess: false, reason: failure };
  return { isSuccess: true, value: readJson(answer.value) ?? null };
}
