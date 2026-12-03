import { gunzipSync } from "node:zlib";

import type { CodeFile } from "@leakd/motor";

/** Os limites da leitura de código, para um repositório grande não derrubar a análise. */
export interface CodeLimits {
  /** Tamanho máximo do código já descompactado, somando tudo. */
  readonly maximumUnpackedBytes: number;
  /** Quantos arquivos entram na lista. Os que passam disso são só contados. */
  readonly maximumFiles: number;
  /** Arquivos maiores que isso entram só com o caminho, sem o conteúdo. */
  readonly maximumFileBytes: number;
  /** Os arquivos de dependências (como o package-lock.json) costumam ser grandes e têm limite próprio. */
  readonly maximumDependencyFileBytes: number;
}

export const DEFAULT_CODE_LIMITS: CodeLimits = {
  maximumUnpackedBytes: 200 * 1024 * 1024,
  maximumFiles: 20_000,
  maximumFileBytes: 512 * 1024,
  maximumDependencyFileBytes: 16 * 1024 * 1024,
};

const DEPENDENCY_FILE =
  /(?:^|\/)(?:package-lock\.json|pnpm-lock\.yaml|yarn\.lock|poetry\.lock|Pipfile\.lock|requirements[^/]{0,40}\.txt)$/;

/** O código lido do pacote (.tar.gz) que a plataforma entrega. */
export interface UnpackedCode {
  readonly files: readonly CodeFile[];
  readonly skippedFiles: number;
}

const BLOCK = 512;
/** Um zero no começo do arquivo é sinal de que não é texto (imagem, banco, programa). */
const BINARY_SAMPLE_BYTES = 8000;

/**
 * Abre o pacote do código na memória, sem gravar nada no disco. O primeiro nível de
 * pasta (o nome que a plataforma dá ao pacote) sai do caminho. Devolve nada se o
 * pacote passar do limite ou estiver corrompido.
 */
export function readTarball(packed: Uint8Array, limits: CodeLimits): UnpackedCode | undefined {
  let tar: Buffer;
  try {
    tar = gunzipSync(packed, { maxOutputLength: limits.maximumUnpackedBytes });
  } catch {
    return undefined;
  }
  const files: CodeFile[] = [];
  let skippedFiles = 0;
  for (const entry of readEntries(tar)) {
    if (entry === undefined) return undefined;
    const path = withoutTopFolder(entry.path);
    if (path === "") continue;
    if (files.length >= limits.maximumFiles) {
      skippedFiles += 1;
      continue;
    }
    const maximumBytes = DEPENDENCY_FILE.test(path)
      ? limits.maximumDependencyFileBytes
      : limits.maximumFileBytes;
    files.push({ path, text: readText(entry.content, maximumBytes) });
  }
  return { files, skippedFiles };
}

interface TarEntry {
  readonly path: string;
  readonly content: Uint8Array;
}

/** Os arquivos comuns do pacote. Um `undefined` no meio diz que o pacote está corrompido. */
function* readEntries(tar: Buffer): Generator<TarEntry | undefined> {
  let offset = 0;
  let longPath: string | undefined;
  while (offset + BLOCK <= tar.length) {
    const header = tar.subarray(offset, offset + BLOCK);
    if (header.every((byte) => byte === 0)) return;
    const size = Number.parseInt(readField(header, 124, 12) || "0", 8);
    if (!Number.isSafeInteger(size) || size < 0 || offset + BLOCK + size > tar.length) {
      yield undefined;
      return;
    }
    const content = tar.subarray(offset + BLOCK, offset + BLOCK + size);
    offset += BLOCK + Math.ceil(size / BLOCK) * BLOCK;
    const type = String.fromCharCode(header[156] ?? 0);
    if (type === "x" || type === "L") {
      longPath = type === "L" ? decode(content).replace(/\0+$/, "") : readPaxPath(content);
      continue;
    }
    const path = longPath ?? headerPath(header);
    longPath = undefined;
    if (type === "0" || type === "\0") yield { path, content };
  }
}

function headerPath(header: Uint8Array): string {
  const name = readField(header, 0, 100);
  const prefix = readField(header, 345, 155);
  return prefix === "" ? name : `${prefix}/${name}`;
}

function readField(header: Uint8Array, start: number, length: number): string {
  const field = header.subarray(start, start + length);
  const end = field.indexOf(0);
  return decode(end === -1 ? field : field.subarray(0, end)).trim();
}

/** O caminho longo guardado no cabeçalho estendido (pax), quando existe. */
function readPaxPath(content: Uint8Array): string | undefined {
  for (const line of decode(content).split("\n")) {
    const match = /^\d+ path=(.*)$/.exec(line);
    if (match?.[1] !== undefined) return match[1];
  }
  return undefined;
}

function withoutTopFolder(path: string): string {
  const slash = path.indexOf("/");
  return slash === -1 ? "" : path.slice(slash + 1);
}

function readText(content: Uint8Array, maximumFileBytes: number): string | null {
  if (content.byteLength > maximumFileBytes) return null;
  if (content.subarray(0, BINARY_SAMPLE_BYTES).includes(0)) return null;
  return decode(content);
}

function decode(bytes: Uint8Array): string {
  return new TextDecoder().decode(bytes);
}
