import type { Result } from "../result/result";

/** O motor só lê: nenhum pedido que altere alguma coisa existe aqui. */
export const READ_ONLY_METHODS = ["GET", "HEAD", "OPTIONS"] as const;

export type ReadOnlyMethod = (typeof READ_ONLY_METHODS)[number];

/** Por que um pedido não aconteceu ou não terminou. */
export const WEB_FAILURES = [
  "invalid-address",
  "blocked-address",
  "unreachable",
  "time-limit-reached",
  "request-limit-reached",
  "response-too-large",
  "too-many-redirects",
  "invalid-certificate",
  // A proteção contra robôs do app respondeu no lugar dele (veja refuseBotChallenges).
  "blocked-by-app",
] as const;

export type WebFailure = (typeof WEB_FAILURES)[number];

export interface WebRequest {
  readonly url: string;
  readonly method?: ReadOnlyMethod;
  readonly headers?: Readonly<Record<string, string>>;
}

export interface WebResponse {
  /** O endereço final, depois dos redirecionamentos. */
  readonly url: string;
  readonly status: number;
  /** Cabeçalhos com o nome em minúsculas. Cabeçalhos repetidos vêm juntos por vírgula. */
  readonly headers: Readonly<Record<string, string>>;
  /** Os cookies que o app tentou gravar, um por item. */
  readonly cookies: readonly string[];
  readonly body: string;
  /** Endereços por onde o pedido passou antes de chegar ao final. */
  readonly redirects: readonly string[];
  /** O certificado da conexão segura. Só existe em HTTPS. */
  readonly certificate?: CertificateDates;
}

/** De quando a quando o certificado da conexão segura vale, em datas ISO. */
export interface CertificateDates {
  readonly validFrom: string;
  readonly expiresAt: string;
}

/** A única porta do motor para a internet. A falha vem com um dos motivos de WEB_FAILURES. */
export interface WebClient {
  fetch(request: WebRequest, signal: AbortSignal): Promise<Result<WebResponse>>;
}
