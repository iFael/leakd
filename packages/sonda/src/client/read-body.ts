import type { IncomingMessage } from "node:http";
import type { Readable } from "node:stream";
import { createBrotliDecompress, createGunzip, createInflate } from "node:zlib";

import type { ReadOnlyMethod } from "@leakd/motor";

export type BodyResult =
  | { readonly isSuccess: true; readonly value: string }
  | { readonly isSuccess: false; readonly reason: "response-too-large" };

interface BodyLimits {
  readonly method: ReadOnlyMethod;
  readonly maximumBodyBytes: number;
}

const DECOMPRESSORS: Readonly<Record<string, () => NodeJS.ReadWriteStream>> = {
  gzip: createGunzip,
  "x-gzip": createGunzip,
  br: createBrotliDecompress,
  deflate: createInflate,
};

/**
 * Lê a resposta até o limite de tamanho. O limite vale para o conteúdo já
 * descompactado, para um arquivo pequeno que vira gigante (bomba de compressão)
 * também ser barrado.
 */
export async function readBody(response: IncomingMessage, limits: BodyLimits): Promise<BodyResult> {
  if (limits.method === "HEAD") {
    response.resume();
    return { isSuccess: true, value: "" };
  }
  const stream = decompress(response);
  const chunks: Buffer[] = [];
  let totalBytes = 0;

  for await (const chunk of stream) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk));
    totalBytes += buffer.length;
    if (totalBytes > limits.maximumBodyBytes) {
      response.destroy();
      return { isSuccess: false, reason: "response-too-large" };
    }
    chunks.push(buffer);
  }
  return { isSuccess: true, value: Buffer.concat(chunks).toString("utf8") };
}

function decompress(response: IncomingMessage): Readable {
  const encoding = response.headers["content-encoding"]?.trim().toLowerCase() ?? "";
  const createDecompressor = DECOMPRESSORS[encoding];
  if (createDecompressor === undefined) return response;
  return response.pipe(createDecompressor()) as unknown as Readable;
}
