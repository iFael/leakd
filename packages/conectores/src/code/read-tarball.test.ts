import { gzipSync } from "node:zlib";

import { describe, expect, it } from "vitest";

import { DEFAULT_CODE_LIMITS, readTarball } from "./read-tarball";

interface FakeEntry {
  readonly name: string;
  readonly content?: string | Uint8Array;
  readonly type?: string;
}

function header(name: string, size: number, type: string): Uint8Array {
  const block = new Uint8Array(512);
  block.set(new TextEncoder().encode(name.slice(0, 100)), 0);
  block.set(new TextEncoder().encode(`${size.toString(8).padStart(11, "0")}\0`), 124);
  block[156] = type.charCodeAt(0);
  return block;
}

function padded(bytes: Uint8Array): Uint8Array {
  const block = new Uint8Array(Math.ceil(bytes.byteLength / 512) * 512);
  block.set(bytes);
  return block;
}

function packTar(entries: readonly FakeEntry[]): Uint8Array {
  const parts = entries.flatMap(({ name, content = "", type = "0" }) => {
    const bytes = typeof content === "string" ? new TextEncoder().encode(content) : content;
    return [header(name, bytes.byteLength, type), padded(bytes)];
  });
  return gzipSync(Buffer.concat([...parts, new Uint8Array(1024)]));
}

describe("readTarball", () => {
  it("reads the files without the package folder", () => {
    const packed = packTar([
      { name: "ana-loja-abc123/", type: "5" },
      { name: "ana-loja-abc123/src/index.ts", content: "export const a = 1;" },
      { name: "ana-loja-abc123/.env", content: "SENHA=x" },
    ]);

    expect(readTarball(packed, DEFAULT_CODE_LIMITS)).toEqual({
      files: [
        { path: "src/index.ts", text: "export const a = 1;" },
        { path: ".env", text: "SENHA=x" },
      ],
      skippedFiles: 0,
    });
  });
});

describe("readTarball file sizes", () => {
  it("reads big dependency files, which have their own limit", () => {
    const limits = { ...DEFAULT_CODE_LIMITS, maximumFileBytes: 10 };
    const packed = packTar([{ name: "p/web/package-lock.json", content: '{"packages": {}}' }]);

    expect(readTarball(packed, limits)?.files).toEqual([
      { path: "web/package-lock.json", text: '{"packages": {}}' },
    ]);
  });

  it("keeps only the path of big or binary files", () => {
    const limits = { ...DEFAULT_CODE_LIMITS, maximumFileBytes: 10 };
    const packed = packTar([
      { name: "p/dump.sql", content: "insert into clientes values (1);" },
      { name: "p/logo.png", content: new Uint8Array([137, 80, 0, 1]) },
    ]);

    expect(readTarball(packed, limits)?.files).toEqual([
      { path: "dump.sql", text: null },
      { path: "logo.png", text: null },
    ]);
  });

  it("uses the long path of the extended header", () => {
    const long = `p/${"pasta/".repeat(30)}chave.pem`;
    const pax = `${String(long.length + 9)} path=${long}\n`;
    const packed = packTar([
      { name: "pax", content: pax, type: "x" },
      { name: "p/cortado", content: "-----BEGIN" },
    ]);

    expect(readTarball(packed, DEFAULT_CODE_LIMITS)?.files[0]?.path).toBe(
      `${"pasta/".repeat(30)}chave.pem`,
    );
  });
});

describe("readTarball limits", () => {
  it("counts the files past the limit without listing them", () => {
    const limits = { ...DEFAULT_CODE_LIMITS, maximumFiles: 1 };
    const packed = packTar([
      { name: "p/a.ts", content: "a" },
      { name: "p/b.ts", content: "b" },
    ]);

    expect(readTarball(packed, limits)).toEqual({
      files: [{ path: "a.ts", text: "a" }],
      skippedFiles: 1,
    });
  });

  it("gives up when the code is too big unpacked or the package is broken", () => {
    const big = packTar([{ name: "p/a.txt", content: "a".repeat(5000) }]);
    const limits = { ...DEFAULT_CODE_LIMITS, maximumUnpackedBytes: 1000 };

    expect(readTarball(big, limits)).toBeUndefined();
    expect(readTarball(new Uint8Array([1, 2, 3]), DEFAULT_CODE_LIMITS)).toBeUndefined();
    const cut = gzipSync(Buffer.concat([header("p/a.txt", 4096, "0"), new Uint8Array(512)]));
    expect(readTarball(cut, DEFAULT_CODE_LIMITS)).toBeUndefined();
  });
});
