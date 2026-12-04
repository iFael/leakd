import type { PlatformHttp } from "../http/platform-http";
import type { SupabaseOAuthSettings } from "./supabase-settings";

/** O que todo pedido ao Supabase precisa: o app, o cliente e o sinal de parar. */
export interface SupabaseContext {
  readonly settings: SupabaseOAuthSettings;
  readonly http: PlatformHttp;
  readonly signal: AbortSignal;
}

/** O acesso de curta duração e o de renovação que o Supabase devolveu. */
export interface SupabaseTokens {
  readonly accessToken: string;
  readonly refreshToken: string;
}
