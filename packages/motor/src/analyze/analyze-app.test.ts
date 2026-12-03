import { describe, expect, it } from "vitest";

import type { Check, CheckSource } from "../check/check";
import { failedWith, passed } from "../check/check-outcome";
import { createFinding } from "../finding/finding";
import { createFakeDnsClient, createFakeWebClient } from "../testing/fake-clients.test-helper";
import type { AnalysisCatalog } from "./analyze-app";
import { analyzeApp } from "./analyze-app";

const PAGE = "https://app.example/";
const PROBLEM = { id: "example", severity: "low", title: "Exemplo" } as const;

function createCheck(id: string, run: Check["run"], source: CheckSource = "site"): Check {
  return {
    id,
    title: id,
    category: "exposure",
    source,
    references: [{ source: "owasp-top-10", code: "A05:2021" }],
    problems: [PROBLEM],
    run,
    describeFix: () => ({
      explanation: "",
      aiInstruction: "",
      manualIntroduction: "",
      manualCode: "",
      fixedConfirmation: "",
    }),
  };
}

function catalogWith(checks: Partial<AnalysisCatalog>): AnalysisCatalog {
  return { generalChecks: [], modules: [], timeLimitPerCheckMs: 1_000, concurrency: 2, ...checks };
}

const signal = new AbortController().signal;

describe("analyzeApp", () => {
  it("gives every check the page already read and the technologies found", async () => {
    const { client } = createFakeWebClient({
      [PAGE]: { body: '<script id="__NEXT_DATA__"></script>' },
    });
    const seen: string[] = [];
    const general = createCheck("general", (context) => {
      seen.push(context.site.url, ...context.technologies.map((entry) => entry.technology.id));
      return Promise.resolve(failedWith([createFinding("general", PROBLEM)]));
    });
    const supabaseOnly = createCheck("supabase-only", () => Promise.resolve(passed()));

    const analysis = await analyzeApp(
      { target: { url: PAGE }, web: client, dns: createFakeDnsClient({}), signal },
      catalogWith({
        generalChecks: [general],
        modules: [{ id: "supabase", technologyIds: ["supabase"], checks: [supabaseOnly] }],
      }),
    );

    expect(analysis.status === "completed" && analysis.reports.map((r) => r.checkId)).toEqual([
      "general",
    ]);
    expect(seen).toEqual([PAGE, "nextjs", "react"]);
  });
});

const CODE = { projectLabel: "ana/loja", files: [], recentChanges: [], skippedFiles: 0 };

function analyzeWithCode(check: Check) {
  return analyzeApp(
    {
      target: { url: PAGE },
      web: createFakeWebClient({ [PAGE]: { body: "<html></html>" } }).client,
      dns: createFakeDnsClient({}),
      signal,
      inside: { code: CODE },
    },
    catalogWith({ generalChecks: [check] }),
  );
}

describe("analyzeApp from the inside", () => {
  it("gives the inside checks what the connectors read", async () => {
    const seen: string[] = [];
    const codeCheck = createCheck(
      "code",
      (context) => {
        seen.push(context.inside.code?.projectLabel ?? "");
        return Promise.resolve(passed());
      },
      "code",
    );

    const analysis = await analyzeWithCode(codeCheck);

    expect(analysis.status === "completed" && analysis.reports).toEqual([
      { checkId: "code", outcome: { status: "passed" } },
    ]);
    expect(seen).toEqual(["ana/loja"]);
  });

  it("never runs an inside check whose platform is not connected", async () => {
    const calls: string[] = [];
    const databaseCheck = createCheck(
      "database",
      () => {
        calls.push("database");
        return Promise.resolve(passed());
      },
      "database",
    );

    const analysis = await analyzeWithCode(databaseCheck);

    expect(analysis.status === "completed" && analysis.reports).toEqual([
      {
        checkId: "database",
        outcome: { status: "not-applicable", reason: "platform-not-connected" },
      },
    ]);
    expect(calls).toEqual([]);
  });
});

describe("analyzeApp when a connected platform could not be read", () => {
  it("says it could not check, never that it passed", async () => {
    const analysis = await analyzeApp(
      {
        target: { url: PAGE },
        web: createFakeWebClient({ [PAGE]: { body: "<html></html>" } }).client,
        dns: createFakeDnsClient({}),
        signal,
        inside: { unreadable: ["database"] },
      },
      catalogWith({
        generalChecks: [createCheck("database", () => Promise.resolve(passed()), "database")],
      }),
    );

    expect(analysis.status === "completed" && analysis.reports).toEqual([
      { checkId: "database", outcome: { status: "inconclusive", reason: "platform-unreachable" } },
    ]);
  });
});

describe("analyzeApp when the page cannot be analyzed", () => {
  it("stops before any check when the page does not open", async () => {
    const analysis = await analyzeApp({
      target: { url: PAGE },
      web: createFakeWebClient({}).client,
      dns: createFakeDnsClient({}),
      signal,
    });

    expect(analysis).toEqual({ status: "unreachable", reason: "unreachable" });
  });

  it.each([401, 403])(
    "stops before any check when the page answers %i asking for login",
    async (status) => {
      const analysis = await analyzeApp({
        target: { url: PAGE },
        web: createFakeWebClient({ [PAGE]: { status, body: "<html>Log in to Vercel</html>" } })
          .client,
        dns: createFakeDnsClient({}),
        signal,
      });

      expect(analysis).toEqual({ status: "unreachable", reason: "access-blocked" });
    },
  );
});
