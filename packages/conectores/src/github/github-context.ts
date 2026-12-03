import type { PlatformHttp } from "../http/platform-http";
import type { GitHubAppSettings } from "./github-settings";

/** Os dois clientes do GitHub: o comum, e o do download do código, com limite maior. */
export interface GitHubHttp {
  readonly api: PlatformHttp;
  readonly download: PlatformHttp;
}

/** O que todo pedido ao GitHub precisa: o crachá do app, os clientes e o sinal de parar. */
export interface GitHubContext {
  readonly settings: GitHubAppSettings;
  readonly http: GitHubHttp;
  readonly signal: AbortSignal;
}
