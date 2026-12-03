import type { PlatformHttp } from "../http/platform-http";
import type { VercelIntegrationSettings } from "./vercel-settings";

/** O que todo pedido à Vercel precisa: o crachá da integração, o cliente e o sinal de parar. */
export interface VercelContext {
  readonly settings: VercelIntegrationSettings;
  readonly http: PlatformHttp;
  readonly signal: AbortSignal;
}

/** O acesso de 1 hora de uma instalação, e o time em que ela foi feita (vazio na conta pessoal). */
export interface VercelAccess {
  readonly token: string;
  readonly teamId: string | null;
}
