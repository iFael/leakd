import { describe, expect, it } from "vitest";

import type { CheckOutcome } from "../../check/check-outcome";
import { createCheckContext } from "../../testing/check-context.test-helper";
import type { FakeFailure, FakePage } from "../../testing/fake-clients.test-helper";
import { createFakeWebClient } from "../../testing/fake-clients.test-helper";
import { DEVELOPMENT_PAGE_CATALOG, MISSING_PAGE_PATH } from "./development-page-catalog";
import { developmentPagesCheck } from "./development-pages-check";

const SITE = "https://app.example";
const NOTHING_THERE = Object.fromEntries(
  [...DEVELOPMENT_PAGE_CATALOG.map((page) => page.path), MISSING_PAGE_PATH].map((path) => [
    `${SITE}${path}`,
    { status: 404, body: "Não encontrado" },
  ]),
);

function runOn(pages: Record<string, FakePage | FakeFailure>, html = "") {
  const { client } = createFakeWebClient({ ...NOTHING_THERE, ...pages });
  return developmentPagesCheck.run(createCheckContext({ site: { html }, web: client }));
}

function problems(outcome: CheckOutcome): readonly string[] {
  if (outcome.status !== "failed") return [];
  return outcome.findings.map((finding) => `${finding.problemId} @ ${finding.location ?? ""}`);
}

describe("development pages", () => {
  it("passes a production app", async () => {
    expect(await runOn({})).toEqual({ status: "passed" });
  });

  it("finds the development server in the home page", async () => {
    const outcome = await runOn({}, '<script type="module" src="/@vite/client"></script>');

    expect(problems(outcome)).toEqual([`development-mode @ ${SITE}/`]);
  });

  it("finds framework debugging in the error page", async () => {
    const outcome = await runOn({
      [`${SITE}${MISSING_PAGE_PATH}`]: {
        status: 404,
        body: "You’re seeing this error because you have <code>DEBUG = True</code>",
      },
    });

    expect(problems(outcome)).toEqual([`development-mode @ ${SITE}${MISSING_PAGE_PATH}`]);
  });

  it("finds open API docs, GraphQL structure and test pages, once each", async () => {
    const graphql = DEVELOPMENT_PAGE_CATALOG.find((page) => page.kind === "graphql-schema");
    const outcome = await runOn({
      [`${SITE}/swagger.json`]: { body: '{"openapi":"3.0.1","paths":{}}' },
      [`${SITE}/openapi.json`]: { body: '{"openapi":"3.1.0"}' },
      [`${SITE}${graphql?.path ?? ""}`]: { body: '{"data":{"__schema":{"queryType":{}}}}' },
      [`${SITE}/info.php`]: { body: "<html><title>phpinfo()</title>" },
    });

    expect(problems(outcome)).toEqual([
      `api-docs-public @ ${SITE}/swagger.json`,
      `graphql-schema-public @ ${SITE}${graphql?.path ?? ""}`,
      `test-page @ ${SITE}/info.php`,
    ]);
  });
});

describe("development pages that need care", () => {
  it("never counts an ordinary page answering every address", async () => {
    const homeEverywhere = Object.fromEntries(
      Object.keys(NOTHING_THERE).map((url) => [url, { body: "<html>Início da loja</html>" }]),
    );

    expect(await runOn(homeEverywhere)).toEqual({ status: "passed" });
  });

  it("does not say the app is clean when it could not ask", async () => {
    const outcome = await runOn({ [`${SITE}/docs`]: { failure: "request-limit-reached" } });

    expect(outcome).toEqual({ status: "inconclusive", reason: "request-limit-reached" });
  });

  it("asks GraphQL only a read question", () => {
    const graphqlPaths = DEVELOPMENT_PAGE_CATALOG.filter((page) => page.kind === "graphql-schema");

    for (const page of graphqlPaths) {
      expect(decodeURIComponent(page.path)).toMatch(/\?query=\{__schema\{queryType\{name\}\}\}$/);
    }
  });
});
