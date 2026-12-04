import { describe, expect, it } from "vitest";

import type { CheckOutcome } from "../../check/check-outcome";
import { createCheckContext } from "../../testing/check-context.test-helper";
import type { FakeFailure, FakePage } from "../../testing/fake-clients.test-helper";
import { createFakeWebClient } from "../../testing/fake-clients.test-helper";
import { EXPOSED_FILE_CATALOG } from "./exposed-file-catalog";
import { exposedFilesCheck } from "./exposed-files-check";

const SITE = "https://app.example";
const HOME = "<!doctype html><html><body>Início</body></html>";

function runOn(pages: Record<string, FakePage | FakeFailure>) {
  const { client, visited } = createFakeWebClient(pages);
  const outcome = exposedFilesCheck.run(createCheckContext({ web: client }));
  return { outcome, visited };
}

function problems(outcome: CheckOutcome): readonly string[] {
  if (outcome.status !== "failed") return [];
  return outcome.findings.map((finding) => `${finding.problemId} @ ${finding.location ?? ""}`);
}

describe("exposed files", () => {
  it("reports files confirmed by their content, once per kind", async () => {
    const { outcome } = runOn({
      [`${SITE}/.env`]: { body: "# configuração\nDATABASE_URL=exemplo\n" },
      [`${SITE}/.env.local`]: { body: "OUTRA=1" },
      [`${SITE}/.git/config`]: { status: 206, body: "[core]\n\trepositoryformatversion = 0" },
      [`${SITE}/dump.sql`]: { body: "-- cópia\nCREATE TABLE clientes (id int);" },
    });

    expect(problems(await outcome)).toEqual([
      `environment-file @ ${SITE}/.env`,
      `git-folder @ ${SITE}/.git/config`,
      `database-backup @ ${SITE}/dump.sql`,
    ]);
  });

  it("never counts a page that the site returns for every address", async () => {
    const everyPath = Object.fromEntries(
      EXPOSED_FILE_CATALOG.map((file) => [`${SITE}${file.path}`, { body: `${HOME} CREATE TABLE` }]),
    );

    expect(await runOn(everyPath).outcome).toEqual({ status: "passed" });
  });

  it("ignores files that are missing, protected or moved to another site", async () => {
    const missing = Object.fromEntries(
      EXPOSED_FILE_CATALOG.map((file) => [`${SITE}${file.path}`, { status: 404 }]),
    );
    const { outcome, visited } = runOn({
      ...missing,
      [`${SITE}/.env`]: { status: 403, body: "API_KEY=x" },
      [`${SITE}/.env.local`]: { status: 404 },
      [`${SITE}/.env.production`]: { url: "https://outro.example/.env", body: "API_KEY=x" },
    });

    expect(await outcome).toEqual({ status: "passed" });
    expect(visited).toHaveLength(EXPOSED_FILE_CATALOG.length);
  });
});

describe("exposed files when requests do not finish", () => {
  it("does not say the site is clean when it could not ask", async () => {
    const pages = Object.fromEntries(
      EXPOSED_FILE_CATALOG.map((file) => [`${SITE}${file.path}`, { status: 404 }]),
    );
    const { outcome } = runOn({
      ...pages,
      [`${SITE}/.git/HEAD`]: { failure: "time-limit-reached" },
    });

    expect(await outcome).toEqual({ status: "inconclusive", reason: "time-limit-reached" });
  });

  it("passes when every file is missing", async () => {
    const pages = Object.fromEntries(
      EXPOSED_FILE_CATALOG.map((file) => [`${SITE}${file.path}`, { status: 404 }]),
    );

    expect(await runOn(pages).outcome).toEqual({ status: "passed" });
  });

  it("asks only for the start of each file", async () => {
    const requests: Record<string, string>[] = [];
    const context = createCheckContext({
      web: {
        fetch: (request) => {
          requests.push({ ...request.headers });
          return Promise.resolve({ isSuccess: false, reason: "time-limit-reached" });
        },
      },
    });

    await exposedFilesCheck.run(context);

    expect(requests[0]).toEqual({ range: "bytes=0-65535" });
  });
});

describe("exposed files behind an anti-robot protection", () => {
  it("does not take the challenge of the anti-robot protection for a missing file", async () => {
    const pages = Object.fromEntries(
      EXPOSED_FILE_CATALOG.map((file) => [`${SITE}${file.path}`, { status: 404 }]),
    );
    const { outcome } = runOn({
      ...pages,
      [`${SITE}/.env`]: { status: 403, headers: { "x-vercel-mitigated": "challenge" } },
    });

    expect(await outcome).toEqual({ status: "inconclusive", reason: "blocked-by-app" });
  });
});
