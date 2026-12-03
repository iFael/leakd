import type { PackageVersion } from "../../advisory/advisory-client";
import type { CodeFile } from "../../inside/inside-sources";
import { DEPENDENCY_PARSERS } from "./dependency-parsers";

/** Até quantas bibliotecas diferentes entram na consulta. */
export const MAXIMUM_PACKAGES = 5000;

/** Uma biblioteca do código e o arquivo de dependências onde ela apareceu primeiro. */
export interface CodeDependency {
  readonly package: PackageVersion;
  readonly file: string;
}

export interface CodeDependencies {
  readonly dependencies: readonly CodeDependency[];
  /** Achou algum arquivo de dependências que o Leakd sabe ler. */
  readonly hasDependencyFile: boolean;
}

/** Lê todos os arquivos de dependências do repositório, sem repetir biblioteca e versão. */
export function readDependencies(files: readonly CodeFile[]): CodeDependencies {
  const found = new Map<string, CodeDependency>();
  let hasDependencyFile = false;
  for (const file of files) {
    if (file.text === null || file.path.includes("node_modules/")) continue;
    const parser = DEPENDENCY_PARSERS.find((candidate) => candidate.fileName.test(file.path));
    if (parser === undefined) continue;
    hasDependencyFile = true;
    for (const { name, version } of parser.parse(file.text)) {
      const key = `${parser.ecosystem}:${name}@${version}`;
      if (found.size >= MAXIMUM_PACKAGES || found.has(key)) continue;
      found.set(key, { package: { ecosystem: parser.ecosystem, name, version }, file: file.path });
    }
  }
  return { dependencies: [...found.values()], hasDependencyFile };
}
