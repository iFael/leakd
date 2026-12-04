import { describe, expect, it } from "vitest";

import type { Check } from "../../check/check";
import type { CheckOutcome } from "../../check/check-outcome";
import type { DatabasePolicy, DatabaseSource } from "../../inside/inside-sources";
import { createCheckContext } from "../../testing/check-context.test-helper";
import {
  openPoliciesCheck,
  publicBucketsCheck,
  rowSecurityCheck,
  visitorFunctionsCheck,
} from "./database-rules-checks";

const SAFE: DatabaseSource = {
  projectLabel: "Loja",
  tables: [
    { schema: "public", name: "pedidos", hasRowSecurity: true, isReachableByVisitors: true },
    { schema: "interno", name: "notas", hasRowSecurity: false, isReachableByVisitors: false },
  ],
  policies: [],
  functions: [
    { schema: "public", name: "somar", runsAsOwner: false, isCallableByVisitors: true },
    { schema: "public", name: "limpar", runsAsOwner: true, isCallableByVisitors: false },
  ],
  buckets: [{ name: "documentos", isPublic: false }],
};

function policy(changes: Partial<DatabasePolicy>): DatabasePolicy {
  return {
    schema: "public",
    table: "pedidos",
    name: "regra",
    command: "select",
    roles: ["anon"],
    usingExpression: "true",
    checkExpression: null,
    ...changes,
  };
}

function runOn(check: Check, database?: DatabaseSource): Promise<CheckOutcome> {
  return check.run(createCheckContext({ inside: database === undefined ? {} : { database } }));
}

function summarize(outcome: CheckOutcome): readonly string[] {
  if (outcome.status !== "failed") return [outcome.status];
  return outcome.findings.map((finding) => `${finding.problemId} @ ${finding.location ?? ""}`);
}

describe.each([rowSecurityCheck, openPoliciesCheck, visitorFunctionsCheck, publicBucketsCheck])(
  "database check $id",
  (check) => {
    it("does not apply when the database is not connected", async () => {
      expect(await runOn(check)).toEqual({
        status: "not-applicable",
        reason: "platform-not-connected",
      });
    });

    it("passes on a database with safe rules", async () => {
      expect(await runOn(check, SAFE)).toEqual({ status: "passed" });
    });
  },
);

describe("database row security", () => {
  it("points only to tables visitors reach without rules", async () => {
    const outcome = await runOn(rowSecurityCheck, {
      ...SAFE,
      tables: [
        ...SAFE.tables,
        { schema: "public", name: "clientes", hasRowSecurity: false, isReachableByVisitors: true },
      ],
    });

    expect(summarize(outcome)).toEqual(["table-without-row-security @ public.clientes"]);
  });
});

describe("database open policies", () => {
  const withPolicies = (...policies: DatabasePolicy[]): DatabaseSource => ({ ...SAFE, policies });

  it("tells reading apart from writing, once per table", async () => {
    const outcome = await runOn(
      openPoliciesCheck,
      withPolicies(
        policy({ usingExpression: "( true )" }),
        policy({ name: "outra", roles: ["public"] }),
        policy({ command: "insert", usingExpression: null, checkExpression: "true" }),
      ),
    );

    expect(summarize(outcome)).toEqual([
      "policy-open-read @ public.pedidos",
      "policy-open-write @ public.pedidos",
    ]);
  });

  it("does not alarm on filtered rules, logged-in rules or unreachable tables", async () => {
    const outcome = await runOn(
      openPoliciesCheck,
      withPolicies(
        policy({ usingExpression: "(auth.uid() = user_id)" }),
        policy({ roles: ["authenticated"] }),
        policy({ schema: "interno", table: "notas" }),
        policy({ command: "insert", usingExpression: "true", checkExpression: "(owner = 1)" }),
      ),
    );

    expect(outcome).toEqual({ status: "passed" });
  });
});

describe("database visitor functions and public buckets", () => {
  it("points to owner-powered functions that visitors can call", async () => {
    const outcome = await runOn(visitorFunctionsCheck, {
      ...SAFE,
      functions: [
        { schema: "public", name: "apagar", runsAsOwner: true, isCallableByVisitors: true },
      ],
    });

    expect(summarize(outcome)).toEqual(["function-runs-as-owner-open @ public.apagar"]);
  });

  it("points to public buckets", async () => {
    const outcome = await runOn(publicBucketsCheck, {
      ...SAFE,
      buckets: [...SAFE.buckets, { name: "fotos", isPublic: true }],
    });

    expect(summarize(outcome)).toEqual(["storage-bucket-public @ fotos"]);
  });

  it("writes a ready-to-run command with the quoted name", () => {
    const guide = visitorFunctionsCheck.describeFix({
      checkId: visitorFunctionsCheck.id,
      problemId: "function-runs-as-owner-open",
      severity: "high",
      title: "",
      location: 'public.sai"r',
    });

    expect(guide.manualCode).toBe(
      'revoke execute on function "public"."sai""r" from anon, public;',
    );
  });
});
