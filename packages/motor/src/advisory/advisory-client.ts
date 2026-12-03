import type { Severity } from "../finding/finding";
import type { Result } from "../result/result";

/** Os ecossistemas de bibliotecas que o Leakd sabe ler no código. */
export const PACKAGE_ECOSYSTEMS = ["npm", "PyPI"] as const;

export type PackageEcosystem = (typeof PACKAGE_ECOSYSTEMS)[number];

/** Uma biblioteca numa versão exata, como aparece no arquivo de dependências. */
export interface PackageVersion {
  readonly ecosystem: PackageEcosystem;
  readonly name: string;
  readonly version: string;
}

/** As falhas públicas conhecidas de uma biblioteca, com a gravidade da pior delas. */
export interface PackageAdvisory {
  readonly package: PackageVersion;
  /** Os códigos públicos das falhas (como CVE-2024-1234 ou GHSA-xxxx). */
  readonly advisoryIds: readonly string[];
  readonly severity: Severity;
}

/**
 * A porta do motor para a base pública de falhas conhecidas (OSV). Só pergunta pelas
 * bibliotecas e versões: nenhum código do app sai daqui.
 */
export interface AdvisoryClient {
  findAdvisories(
    packages: readonly PackageVersion[],
    signal: AbortSignal,
  ): Promise<Result<readonly PackageAdvisory[]>>;
}

/** Sem a base de falhas configurada, a verificação sai "não deu para verificar". */
export const UNAVAILABLE_ADVISORIES: AdvisoryClient = {
  findAdvisories: () => Promise.resolve({ isSuccess: false, reason: "unavailable" }),
};
