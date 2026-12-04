import { describe, expect, it } from "vitest";

import type { CheckOutcome } from "../../check/check-outcome";
import type { DatabasePolicy, DatabaseSource } from "../../inside/inside-sources";
import { createCheckContext } from "../../testing/check-context.test-helper";
import type { FakeFailure, FakePage } from "../../testing/fake-clients.test-helper";
import { createFakeWebClient } from "../../testing/fake-clients.test-helper";
import { scripts } from "../../testing/site-snapshot.test-helper";
import { jwtWithRole } from "../../testing/token.test-helper";
import { openDatabaseCheck } from "./open-database-check";

const PROJECT = "https://abcdefghijklmnopqrst.supabase.co";
const ANONYMOUS_KEY = jwtWithRole("anon");
const SUPABASE_SCRIPT = `createClient("${PROJECT}", "${ANONYMOUS_KEY}")`;
const SCHEMA = {
  body: JSON.stringify({ paths: { "/": {}, "/perfis": {}, "/produtos": {}, "/rpc/soma": {} } }),
};

function table(name: string): string {
  return `${PROJECT}/rest/v1/${name}?select=*&limit=1`;
}

function runOn(
  script: string,
  technologyIds: string[],
  pages: Record<string, FakePage | FakeFailure>,
) {
  const { client, visited } = createFakeWebClient(pages);
  const context = createCheckContext({
    site: { scripts: scripts(script) },
    technologyIds,
    web: client,
  });
  return { outcome: openDatabaseCheck.run(context), visited };
}

function summary(outcome: CheckOutcome): readonly string[] {
  if (outcome.status !== "failed") return [];
  return outcome.findings.map((finding) =>
    `${finding.problemId} @ ${finding.location ?? ""} ${finding.evidence ?? ""}`.trim(),
  );
}

describe("open database on Supabase", () => {
  it("reads one row of each table and keeps only the names of personal columns", async () => {
    const { outcome, visited } = runOn(SUPABASE_SCRIPT, ["supabase"], {
      [`${PROJECT}/rest/v1/`]: SCHEMA,
      [table("perfis")]: { body: '[{"id":1,"nome":"Ana","email":"ana@exemplo.com","cpf":"000"}]' },
      [table("produtos")]: { body: '[{"id":1,"titulo":"Caneca"}]' },
    });

    const result = await outcome;
    expect(summary(result)).toEqual([
      "open-table-personal-data @ perfis colunas com dados pessoais: email, cpf",
      "open-table @ produtos",
    ]);
    expect(JSON.stringify(result)).not.toContain("ana@exemplo.com");
    expect(visited).toEqual([`${PROJECT}/rest/v1/`, table("perfis"), table("produtos")]);
  });

  it("passes when the tables answer empty or refuse", async () => {
    const { outcome } = runOn(SUPABASE_SCRIPT, ["supabase"], {
      [`${PROJECT}/rest/v1/`]: SCHEMA,
      [table("perfis")]: { body: "[]" },
      [table("produtos")]: { status: 401, body: '{"message":"permission denied"}' },
    });

    expect(await outcome).toEqual({ status: "passed" });
  });

  it("tries common table names when the list is hidden", async () => {
    const { outcome } = runOn(SUPABASE_SCRIPT, ["supabase"], {
      [`${PROJECT}/rest/v1/`]: { status: 401 },
      ...Object.fromEntries(
        ["profiles", "users", "usuarios", "clientes", "customers", "orders"].map((name) => [
          table(name),
          { body: "[]" },
        ]),
      ),
      [table("pedidos")]: { body: '[{"id":7,"telefone":"x"}]' },
    });

    expect(summary(await outcome)).toEqual([
      "open-table-personal-data @ pedidos colunas com dados pessoais: telefone",
    ]);
  });
});

describe("open database on Supabase that cannot be read", () => {
  it("does not conclude without the public key or when a table does not answer", async () => {
    const withoutKey = runOn(`createClient("${PROJECT}")`, ["supabase"], {});
    const stuck = runOn(SUPABASE_SCRIPT, ["supabase"], {
      [`${PROJECT}/rest/v1/`]: SCHEMA,
      [table("perfis")]: { failure: "time-limit-reached" },
    });

    expect(await withoutKey.outcome).toEqual({
      status: "inconclusive",
      reason: "unexpected-response",
    });
    expect(await stuck.outcome).toEqual({ status: "inconclusive", reason: "time-limit-reached" });
  });
});

describe("open database on Firebase and in general", () => {
  const DATABASE = "https://meu-app-exemplo.firebaseio.com";
  const firebaseScript = `databaseURL: "${DATABASE}"`;

  it("reports a Realtime Database open for reading", async () => {
    const { outcome } = runOn(firebaseScript, ["firebase"], {
      [`${DATABASE}/.json?shallow=true`]: { body: '{"usuarios":true}' },
    });

    expect(summary(await outcome)).toEqual([`open-realtime-database @ ${DATABASE}`]);
  });

  it("passes a locked Realtime Database", async () => {
    const { outcome } = runOn(firebaseScript, ["firebase"], {
      [`${DATABASE}/.json?shallow=true`]: { status: 401, body: '{"error":"Permission denied"}' },
    });

    expect(await outcome).toEqual({ status: "passed" });
  });

  it("does not apply when no known database is used", async () => {
    const { outcome, visited } = runOn("", [], {});

    expect(await outcome).toEqual({ status: "not-applicable", reason: "technology-not-used" });
    expect(visited).toEqual([]);
  });
});

const INSIDE_ROWS = {
  [`${PROJECT}/rest/v1/`]: SCHEMA,
  [table("perfis")]: { body: '[{"id":1,"email":"ana@exemplo.com"}]' },
  [table("produtos")]: { body: '[{"id":1,"titulo":"Caneca"}]' },
};
const PUBLISHED_ONLY: DatabasePolicy = {
  schema: "public",
  table: "produtos",
  name: "publicados",
  command: "select",
  roles: ["anon"],
  usingExpression: "(publicado = true)",
  checkExpression: null,
};
const INSIDE_DATABASE: DatabaseSource = {
  projectLabel: "Loja",
  tables: ["perfis", "produtos"].map((name) => ({
    schema: "public",
    name,
    hasRowSecurity: true,
    isReachableByVisitors: true,
  })),
  policies: [PUBLISHED_ONLY, { ...PUBLISHED_ONLY, table: "perfis", usingExpression: "true" }],
  functions: [],
  buckets: [],
};

describe("open database on Supabase with the database connected", () => {
  function runInside(database: DatabaseSource): Promise<CheckOutcome> {
    const { client } = createFakeWebClient(INSIDE_ROWS);
    return openDatabaseCheck.run(
      createCheckContext({
        site: { scripts: scripts(SUPABASE_SCRIPT) },
        technologyIds: ["supabase"],
        web: client,
        inside: { database },
      }),
    );
  }

  it("does not alarm on a table a filtered rule opens on purpose, but keeps personal data", async () => {
    expect(summary(await runInside(INSIDE_DATABASE))).toEqual([
      "open-table-personal-data @ perfis colunas com dados pessoais: email",
    ]);
  });

  it("still alarms when the visitors' rule lets every row through", async () => {
    const opened = {
      ...INSIDE_DATABASE,
      policies: [{ ...PUBLISHED_ONLY, usingExpression: "true" }],
    };

    expect(summary(await runInside(opened))).toContain("open-table @ produtos");
  });
});
