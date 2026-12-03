import { describe, expect, it } from "vitest";

import type { CheckOutcome } from "../../check/check-outcome";
import type { CodeFile } from "../../inside/inside-sources";
import { createCheckContext } from "../../testing/check-context.test-helper";
import { secretFilesCheck } from "./secret-files-check";

const PRIVATE_KEY_HEADER = ["-----BEGIN", "PRIVATE", "KEY-----"].join(" ");

function runOn(...files: CodeFile[]): Promise<CheckOutcome> {
  return secretFilesCheck.run(
    createCheckContext({
      inside: { code: { projectLabel: "ana/loja", files, recentChanges: [], skippedFiles: 0 } },
    }),
  );
}

function problems(outcome: CheckOutcome): readonly string[] {
  if (outcome.status !== "failed") return [outcome.status];
  return outcome.findings.map((finding) => `${finding.problemId} @ ${finding.location ?? ""}`);
}

describe("secret files in the repository", () => {
  it("passes a repository with only examples, migrations and public certificates", async () => {
    const outcome = await runOn(
      { path: ".env.example", text: "STRIPE=" },
      { path: "apps/web/.env.template", text: "" },
      { path: "supabase/migrations/20261203_tabelas.sql", text: "create table clientes (id int);" },
      { path: "certs/publico.pem", text: "-----BEGIN CERTIFICATE-----" },
      { path: "src/env.ts", text: "export const env = process.env;" },
    );

    expect(outcome).toEqual({ status: "passed" });
  });

  it("finds env files, database copies, private keys and service accounts", async () => {
    const outcome = await runOn(
      { path: ".env", text: "STRIPE=x" },
      { path: "apps/api/.env.production", text: null },
      { path: "backup/clientes.sql", text: "-- PostgreSQL database dump\ninsert into x;" },
      { path: "dados/app.sqlite", text: null },
      { path: "deploy/servidor.pem", text: `${PRIVATE_KEY_HEADER}\nabc` },
      { path: "keys/id_ed25519", text: null },
      {
        path: "firebase-admin.json",
        text: '{"type": "service_account", "project_id": "x", "private_key": "y"}',
      },
    );

    expect(problems(outcome)).toEqual([
      "env-file-in-repository @ .env",
      "env-file-in-repository @ apps/api/.env.production",
      "database-dump-in-repository @ backup/clientes.sql",
      "database-dump-in-repository @ dados/app.sqlite",
      "private-key-file-in-repository @ deploy/servidor.pem",
      "private-key-file-in-repository @ keys/id_ed25519",
      "service-account-in-repository @ firebase-admin.json",
    ]);
  });
});

describe("secret files without a repository", () => {
  it("does not apply when no repository is connected", async () => {
    await expect(secretFilesCheck.run(createCheckContext())).resolves.toEqual({
      status: "not-applicable",
      reason: "platform-not-connected",
    });
  });
});

describe("secret files guide", () => {
  it("quotes the file name so the command cannot run anything else", () => {
    const [problem] = secretFilesCheck.problems;
    if (problem === undefined) throw new Error("deveria ter problemas");
    const guide = secretFilesCheck.describeFix({
      checkId: secretFilesCheck.id,
      problemId: problem.id,
      severity: problem.severity,
      title: problem.title,
      location: "a'$(rm -rf ~)'.env",
    });

    expect(guide.manualCode).toContain(`git rm --cached 'a'\\''$(rm -rf ~)'\\''.env'`);
  });
});
