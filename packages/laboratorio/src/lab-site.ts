import type { DnsRecordType } from "@leakd/motor";

/** Uma resposta do site de exemplo. */
export interface LabPage {
  readonly status?: number;
  readonly headers?: Readonly<Record<string, string>>;
  readonly cookies?: readonly string[];
  readonly body?: string;
}

/**
 * Um site de exemplo do laboratório, escrito só com dados. Ele imita um tipo de
 * app real, com ou sem falhas, e diz o que o motor deve encontrar nele.
 */
export interface LabSite {
  readonly name: string;
  /** O que o site imita, em português simples. */
  readonly description: string;
  /** As páginas por caminho, como "/" e "/app.js". Caminho fora da lista responde 404. */
  readonly pages: Readonly<Record<string, LabPage>>;
  /** Os registros de DNS do nome do site. */
  readonly dns?: Partial<Readonly<Record<DnsRecordType, readonly string[]>>>;
  /** As tecnologias que a detecção deve achar, na ordem do catálogo. */
  readonly expectedTechnologies: readonly string[];
  /** Abre com conexão segura (HTTPS), com um certificado de teste. */
  readonly isSecure?: boolean;
  /**
   * Os problemas que a análise deve encontrar, como "secure-connection/no-https".
   * Nenhum outro pode aparecer: é assim que se prova que não há alarme falso.
   */
  readonly expectedFindings: readonly string[];
}
