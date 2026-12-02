import { describe, expect, it } from "vitest";

import { findMetaTokens, MAXIMUM_HEAD_CHARACTERS } from "./find-meta-tokens";

const TOKEN = `lkd-${"ab".repeat(16)}`;

function page(head: string, body = ""): string {
  return `<!doctype html><html><head>${head}</head><body>${body}</body></html>`;
}

describe("findMetaTokens", () => {
  it("finds the proof line in the head", () => {
    expect(findMetaTokens(page(`<meta name="leakd-verificacao" content="${TOKEN}">`))).toEqual([
      TOKEN,
    ]);
  });

  it.each([
    [`<meta content="${TOKEN}" name="leakd-verificacao">`],
    [`<meta name='leakd-verificacao' content='${TOKEN}' />`],
    [`<meta name=leakd-verificacao content=${TOKEN}>`],
    [`<META NAME="Leakd-Verificacao" CONTENT="${TOKEN.toUpperCase()}">`],
    [`<meta\n  name = "leakd-verificacao"\n  content = " ${TOKEN} "\n>`],
  ])("accepts the usual ways of writing it: %j", (tag) => {
    expect(findMetaTokens(page(tag))).toEqual([TOKEN]);
  });

  it("returns every proof line, so an old one does not hide the new one", () => {
    const head = `<meta name="leakd-verificacao" content="antigo"><meta name="leakd-verificacao" content="${TOKEN}">`;
    expect(findMetaTokens(page(head))).toEqual(["antigo", TOKEN]);
  });

  it("ignores other meta lines and lines without content", () => {
    const head = `<meta name="description" content="${TOKEN}"><meta name="leakd-verificacao"><meta property="leakd-verificacao" content="${TOKEN}">`;
    expect(findMetaTokens(page(head))).toEqual([]);
  });

  it("ignores lines outside the head, where visitors can write", () => {
    const comment = `<meta name="leakd-verificacao" content="${TOKEN}">`;
    expect(findMetaTokens(page("<title>Loja</title>", comment))).toEqual([]);
  });

  it("reads only the start of a page without a closing head", () => {
    const late = `<html><head>${" ".repeat(MAXIMUM_HEAD_CHARACTERS)}<meta name="leakd-verificacao" content="${TOKEN}">`;
    expect(findMetaTokens(late)).toEqual([]);
  });
});

describe("findMetaTokens safety", () => {
  it("does not stop on hostile pages", () => {
    const hostilePages = [
      "<meta ".repeat(200_000),
      `<meta name="${"a".repeat(1_000_000)}`,
      `<meta ${"name=".repeat(200_000)}>`,
      `<head>${"<meta name=leakd-verificacao content=x>".repeat(20_000)}`,
    ];
    for (const html of hostilePages) {
      const startedAt = performance.now();
      findMetaTokens(html);
      // Folgado de propósito: o CI roda em paralelo e mais devagar.
      expect(performance.now() - startedAt).toBeLessThan(1_000);
    }
  });
});
