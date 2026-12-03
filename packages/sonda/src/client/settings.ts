import type { AddressPolicy } from "./guarded-lookup";

export interface WebLimits {
  /** Tempo máximo de cada pedido, incluindo os redirecionamentos. */
  readonly timeLimitPerRequestMs: number;
  /** Tamanho máximo de uma resposta, já descompactada. */
  readonly maximumBodyBytes: number;
  /** Quantos pedidos uma análise inteira pode fazer, contando cada redirecionamento. */
  readonly maximumRequests: number;
  readonly maximumRedirects: number;
}

/** Limites pensados para não pesar no app analisado e não travar a análise. */
export const DEFAULT_WEB_LIMITS: WebLimits = {
  timeLimitPerRequestMs: 10_000,
  maximumBodyBytes: 5 * 1024 * 1024,
  maximumRequests: 150,
  maximumRedirects: 5,
};

/** Como o Leakd se apresenta: o dono do app reconhece os pedidos nos registros dele. */
export const LEAKD_USER_AGENT = "LeakdBot/1.0 (verificacao de seguranca; +https://leakd.com.br)";

export interface ClientSettings {
  readonly limits: WebLimits;
  readonly isAddressAllowed: AddressPolicy;
  readonly isPortAllowed: (port: string) => boolean;
  /**
   * Certificados aceitos além dos da internet. Só o laboratório usa, para os
   * sites de exemplo abrirem com HTTPS na própria máquina.
   */
  readonly trustedCertificates?: readonly string[];
}
