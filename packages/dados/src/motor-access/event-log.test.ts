import { describe, expect, it } from "vitest";

import { createEventLog, toEventRow } from "./event-log";
import type { MotorDatabase, MotorValue } from "./motor-database";

const ANALYSIS_ID = "5e6f7a8b-1111-4222-8333-944455556666";

function fakeDatabase(isDown = false): {
  database: MotorDatabase;
  calls: MotorValue[][];
  statements: string[];
} {
  const calls: MotorValue[][] = [];
  const statements: string[] = [];
  const database: MotorDatabase = {
    execute: async (statement, values) => {
      calls.push([...values]);
      statements.push(statement);
      if (isDown) throw new Error("caiu");
      return Promise.resolve(1);
    },
    queryRows: () => Promise.resolve([]),
  };
  return { database, calls, statements };
}

describe("toEventRow", () => {
  it("keeps a well formed event as it is", () => {
    expect(
      toEventRow("web", {
        level: "info",
        event: "analysis.finished",
        outcome: "completed",
        durationMs: 1234.6,
        details: { analysisId: ANALYSIS_ID, findings: 3, isScheduled: false },
      }),
    ).toEqual({
      source: "web",
      level: "info",
      event: "analysis.finished",
      outcome: "completed",
      durationMs: 1235,
      details: { analysisId: ANALYSIS_ID, findings: 3, isScheduled: false },
    });
  });
});

describe("toEventRow safety", () => {
  it("never keeps free text, addresses or e-mails", () => {
    const row = toEventRow("monitor", {
      level: "error",
      event: "Falhou em https://loja.com.br",
      outcome: "ana@exemplo.com",
      durationMs: Number.NaN,
      details: {
        address: "https://loja.com.br",
        email: "ana@exemplo.com",
        "chave estranha": "x",
        count: Number.POSITIVE_INFINITY,
      },
    });

    expect(row).toEqual({
      source: "monitor",
      level: "error",
      event: "invalid-event",
      outcome: null,
      durationMs: null,
      details: { address: "unsafe-value", email: "unsafe-value", count: "unsafe-value" },
    });
  });
});

describe("toEventRow limits", () => {
  it("limits the duration and the number of details", () => {
    const details = Object.fromEntries(
      Array.from({ length: 20 }, (_, index) => [`item${String(index)}`, index]),
    );
    const row = toEventRow("web", { level: "warn", event: "x", durationMs: -5, details });

    expect(row.durationMs).toBe(0);
    expect(Object.keys(row.details)).toHaveLength(12);
  });
});

describe("createEventLog", () => {
  it("saves the cleaned event apart from the command and echoes one JSON line", async () => {
    const { database, calls, statements } = fakeDatabase();
    const lines: string[] = [];
    const log = createEventLog({ source: "web", database, echo: (line) => lines.push(line) });

    await log.record({ level: "info", event: "analysis.started", details: { by: "person" } });

    expect(calls).toEqual([["web", "info", "analysis.started", null, null, '{"by":"person"}']]);
    // Como texto: mandar como jsonb faria o cliente codificar de novo e o banco recusar.
    expect(statements[0]).toMatch(/\$6::text::jsonb\)$/);
    expect(JSON.parse(lines[0] ?? "")).toMatchObject({ source: "web", event: "analysis.started" });
  });

  it("never fails, even when the database is down or missing", async () => {
    const lines: string[] = [];
    const echo = (line: string): void => {
      lines.push(line);
    };

    await createEventLog({ source: "web", database: fakeDatabase(true).database, echo }).record({
      level: "error",
      event: "request.failed",
      durationMs: 10,
    });
    await createEventLog({ source: "web" }).record({ level: "info", event: "x" });

    expect(lines.map((line) => (JSON.parse(line) as { event: string }).event)).toEqual([
      "request.failed",
      "event-log.write-failed",
    ]);
  });
});
