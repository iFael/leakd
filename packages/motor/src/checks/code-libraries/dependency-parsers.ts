import type { PackageEcosystem } from "../../advisory/advisory-client";

/** Uma biblioteca achada num arquivo de dependências, antes de saber o ecossistema. */
export interface ParsedPackage {
  readonly name: string;
  readonly version: string;
}

/** Um leitor de arquivo de dependências: devolve as bibliotecas nas versões exatas. */
export interface DependencyParser {
  readonly ecosystem: PackageEcosystem;
  /** O nome do arquivo, no fim do caminho. */
  readonly fileName: RegExp;
  parse(text: string): readonly ParsedPackage[];
}

const EXACT_VERSION = /^[0-9][0-9A-Za-z.+_-]{0,63}$/;

function exact(name: string, version: string): ParsedPackage[] {
  return name !== "" && name.length <= 214 && EXACT_VERSION.test(version)
    ? [{ name, version }]
    : [];
}

function readJsonObject(text: string): Record<string, unknown> | undefined {
  try {
    const value: unknown = JSON.parse(text);
    return typeof value === "object" && value !== null
      ? (value as Record<string, unknown>)
      : undefined;
  } catch {
    return undefined;
  }
}

function entries(value: unknown): [string, unknown][] {
  return typeof value === "object" && value !== null ? Object.entries(value) : [];
}

function versionOf(value: unknown): string {
  if (typeof value !== "object" || value === null || !("version" in value)) return "";
  return typeof value.version === "string" ? value.version : "";
}

/** package-lock.json: o formato novo lista "node_modules/<nome>"; o antigo, "dependencies". */
function parsePackageLock(text: string): ParsedPackage[] {
  const lock = readJsonObject(text);
  if (lock === undefined) return [];
  const modern = entries(lock.packages).flatMap(([path, info]) => {
    const index = path.lastIndexOf("node_modules/");
    return index === -1 ? [] : exact(path.slice(index + "node_modules/".length), versionOf(info));
  });
  return modern.length > 0 ? modern : parseLegacyDependencies(lock.dependencies);
}

function parseLegacyDependencies(dependencies: unknown, depth = 0): ParsedPackage[] {
  if (depth > 20) return [];
  return entries(dependencies).flatMap(([name, info]) => [
    ...exact(name, versionOf(info)),
    ...parseLegacyDependencies(
      typeof info === "object" && info !== null && "dependencies" in info ? info.dependencies : {},
      depth + 1,
    ),
  ]);
}

/** pnpm-lock.yaml: cada biblioteca é uma linha "  nome@versão:" (ou "/nome@versão:"). */
const PNPM_ENTRY = /^ {2}'?\/?((?:@[^/@\s']{1,100}\/)?[^/@\s']{1,214})@([0-9][^(\s':]{0,63})/gm;

function parsePnpmLock(text: string): ParsedPackage[] {
  return [...text.matchAll(PNPM_ENTRY)].flatMap(([, name = "", version = ""]) =>
    exact(name, version),
  );
}

/** yarn.lock: o cabeçalho diz o nome ("nome@faixa:") e a linha seguinte, a versão. */
const YARN_BLOCK =
  /^"?((?:@[^/@\s"]{1,100}\/)?[^/@\s"]{1,214})@[^\n]*:\n(?: {2}[^\n]*\n){0,6}? {2}version:? "?([0-9][^"\s]{0,63})"?/gm;

function parseYarnLock(text: string): ParsedPackage[] {
  return [...text.matchAll(YARN_BLOCK)].flatMap(([, name = "", version = ""]) =>
    exact(name, version),
  );
}

/** requirements.txt: só as linhas com versão exata ("nome==1.2.3"). */
const REQUIREMENT =
  /^([A-Za-z0-9][A-Za-z0-9._-]{0,100})(?:\[[^\]]{0,100}\])?\s*==\s*([0-9][^\s;#]{0,63})/gm;

function parseRequirements(text: string): ParsedPackage[] {
  return [...text.matchAll(REQUIREMENT)].flatMap(([, name = "", version = ""]) =>
    exact(name, version),
  );
}

/** poetry.lock: blocos [[package]] com name e version. */
const POETRY_PACKAGE = /^\[\[package\]\]\nname = "([^"\n]{1,214})"\nversion = "([^"\n]{1,64})"/gm;

function parsePoetryLock(text: string): ParsedPackage[] {
  return [...text.matchAll(POETRY_PACKAGE)].flatMap(([, name = "", version = ""]) =>
    exact(name, version),
  );
}

/** Pipfile.lock: "default" e "develop", com a versão no formato "==1.2.3". */
function parsePipfileLock(text: string): ParsedPackage[] {
  const lock = readJsonObject(text);
  if (lock === undefined) return [];
  return [...entries(lock.default), ...entries(lock.develop)].flatMap(([name, info]) =>
    exact(name, versionOf(info).replace(/^==/, "")),
  );
}

export const DEPENDENCY_PARSERS: readonly DependencyParser[] = [
  { ecosystem: "npm", fileName: /(?:^|\/)package-lock\.json$/, parse: parsePackageLock },
  { ecosystem: "npm", fileName: /(?:^|\/)pnpm-lock\.yaml$/, parse: parsePnpmLock },
  { ecosystem: "npm", fileName: /(?:^|\/)yarn\.lock$/, parse: parseYarnLock },
  { ecosystem: "PyPI", fileName: /(?:^|\/)requirements[^/]{0,40}\.txt$/, parse: parseRequirements },
  { ecosystem: "PyPI", fileName: /(?:^|\/)poetry\.lock$/, parse: parsePoetryLock },
  { ecosystem: "PyPI", fileName: /(?:^|\/)Pipfile\.lock$/, parse: parsePipfileLock },
];
