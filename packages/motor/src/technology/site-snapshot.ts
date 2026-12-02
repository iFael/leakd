/**
 * O que o motor viu do app numa visita só de leitura. É daqui que a detecção
 * de tecnologias tira as pistas, sem precisar ir à internet de novo.
 */
export interface SiteSnapshot {
  /** O endereço final da página, depois dos redirecionamentos. */
  readonly url: string;
  /** Cabeçalhos com o nome em minúsculas. */
  readonly headers: Readonly<Record<string, string>>;
  /** Só os nomes dos cookies, nunca os valores. */
  readonly cookieNames: readonly string[];
  readonly html: string;
  /** Endereços de scripts, estilos, imagens e links citados na página. */
  readonly resourceUrls: readonly string[];
  /** O conteúdo dos scripts do próprio app que foram lidos. */
  readonly scripts: readonly string[];
  /** Para onde o nome do app aponta no DNS (registros CNAME). */
  readonly aliases: readonly string[];
}
