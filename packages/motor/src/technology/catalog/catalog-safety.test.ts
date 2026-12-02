import { describe, expect, it } from "vitest";

import { TECHNOLOGY_CATALOG } from "./technology-catalog";

/**
 * O app analisado controla o texto que as pistas leem. Um padrão mal escrito
 * pode levar minutos num texto feito de propósito e travar a análise.
 */
const HOSTILE_TEXTS = [
  "a".repeat(1_000_000),
  "a-".repeat(500_000),
  "a.".repeat(500_000),
  ".s3.".repeat(250_000),
  "clerk.".repeat(160_000),
  `src="${"a".repeat(1_000_000)}`,
];

const PATTERNS = TECHNOLOGY_CATALOG.flatMap((entry) => entry.signals).flatMap((signal) =>
  signal.pattern === undefined ? [] : [signal.pattern],
);

// Folgado de propósito: um padrão correto leva milissegundos; um perigoso, minutos.
const TIME_LIMIT_MS = 1_000;

describe("technology catalog safety", () => {
  it.each(HOSTILE_TEXTS.map((text) => [text.slice(0, 12), text] as const))(
    "reads a hostile text starting with %j quickly",
    (_start, text) => {
      for (const pattern of PATTERNS) {
        const startedAt = performance.now();
        pattern.test(text);
        expect(performance.now() - startedAt, String(pattern)).toBeLessThan(TIME_LIMIT_MS);
      }
    },
  );
});
