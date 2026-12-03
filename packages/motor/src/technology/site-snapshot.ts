import type { CertificateDates } from "../web/web-client";

/** Um cookie que o app tentou gravar, só com o nome e as travas, nunca o valor. */
export interface PageCookie {
  readonly name: string;
  /** Só viaja por conexão segura (Secure). */
  readonly isSecure: boolean;
  /** O código da página não consegue ler (HttpOnly). */
  readonly isHttpOnly: boolean;
  /** Quando o navegador manda o cookie para pedidos vindos de outros sites (SameSite), em minúsculas. */
  readonly sameSite: string | undefined;
}

/** Um script do próprio app que foi lido. */
export interface PageScript {
  readonly url: string;
  readonly content: string;
}

/**
 * O que o motor viu do app numa visita só de leitura. É daqui que a detecção de
 * tecnologias e as verificações tiram o que precisam, sem ir à internet de novo.
 */
export interface SiteSnapshot {
  /** O endereço final da página, depois dos redirecionamentos. */
  readonly url: string;
  readonly status: number;
  /** Endereços por onde a visita passou antes de chegar ao final. */
  readonly redirects: readonly string[];
  /** Cabeçalhos com o nome em minúsculas. */
  readonly headers: Readonly<Record<string, string>>;
  readonly cookies: readonly PageCookie[];
  readonly html: string;
  /** Endereços de scripts, estilos, imagens e links citados na página. */
  readonly resourceUrls: readonly string[];
  /** Os scripts do próprio app que foram lidos. */
  readonly scripts: readonly PageScript[];
  /** Para onde o nome do app aponta no DNS (registros CNAME). */
  readonly aliases: readonly string[];
  /** O certificado da conexão segura, se a página abriu por HTTPS. */
  readonly certificate?: CertificateDates;
}
