import { describe, expect, it } from "vitest";

import type { FakeFailure, FakePage } from "../../testing/fake-clients.test-helper";
import { createFakeWebClient } from "../../testing/fake-clients.test-helper";
import { createCheckContext } from "../../testing/check-context.test-helper";
import { scripts } from "../../testing/site-snapshot.test-helper";
import { findApiPaths } from "./api-paths";
import { personalDataApiCheck } from "./personal-data-api-check";
import { findPersonalFields } from "./personal-fields";

const SITE = "https://app.example";
const PEOPLE = JSON.stringify([
  { id: 1, nome: "Ana", email: "ana@exemplo.com", cpf: "123.456.789-09" },
  { id: 2, nome: "Bia", email: "bia@exemplo.com", cpf: "98765432100" },
]);

function runOn(script: string, pages: Record<string, FakePage | FakeFailure>) {
  const { client, visited } = createFakeWebClient(pages);
  const context = createCheckContext({ site: { scripts: scripts(script) }, web: client });
  return { outcome: personalDataApiCheck.run(context), visited };
}

describe("personal data in the app's API", () => {
  it("reports an address that lists people without login, naming only the fields", async () => {
    const { outcome } = runOn('fetch("/api/clientes"); fetch("/api/produtos")', {
      [`${SITE}/api/clientes`]: { body: PEOPLE },
      [`${SITE}/api/produtos`]: { body: '[{"titulo":"Caneca"}]' },
    });

    const result = await outcome;
    expect(
      result.status === "failed" && result.findings.map((f) => [f.location, f.evidence]),
    ).toEqual([["/api/clientes", "campos: email, cpf"]]);
    expect(JSON.stringify(result)).not.toContain("ana@exemplo.com");
  });

  it("passes when the address asks for login or shows only one contact", async () => {
    const { outcome } = runOn('fetch("/api/clientes"); fetch("/api/contato")', {
      [`${SITE}/api/clientes`]: { status: 401, body: PEOPLE },
      [`${SITE}/api/contato`]: {
        body: '{"email":"contato@empresa.com","telefone":"(11) 3333-4444"}',
      },
    });

    expect(await outcome).toEqual({ status: "passed" });
  });

  it("does not apply when the code calls no API of the site", async () => {
    expect(await runOn("fetch('https://outro.example/api/x')", {}).outcome).toEqual({
      status: "not-applicable",
      reason: "feature-not-found",
    });
  });

  it("cannot pass when an address did not answer", async () => {
    const { outcome } = runOn('fetch("/api/clientes")', {
      [`${SITE}/api/clientes`]: { failure: "time-limit-reached" },
    });

    expect(await outcome).toEqual({ status: "inconclusive", reason: "time-limit-reached" });
  });
});

describe("finding API addresses and personal fields", () => {
  it("keeps only fixed paths, without repeats and up to the limit", () => {
    const code = [
      '"/api/a"',
      "`/api/${id}`",
      '"/api/b/:id"',
      '"/api/a"',
      '"/api/../segredo"',
      ...Array.from({ length: 10 }, (_, index) => `'/api/item${String(index)}'`),
    ].join(" ");

    const paths = findApiPaths({ html: "", scripts: scripts(code) });
    expect(paths[0]).toBe("/api/a");
    expect(paths).not.toContain("/api/../segredo");
    expect(paths).toHaveLength(8);
  });

  it("reads a response cut in the middle and ignores fields with other content", () => {
    const cut = `${PEOPLE.slice(0, -2)}, {"email": "cara@exem`;
    expect(findPersonalFields(cut)).toEqual(["email", "cpf"]);
    expect(findPersonalFields('[{"email":"sim"},{"email":"nao"},{"cpf":"1"}]')).toEqual([]);
  });

  it("reads a huge hostile response quickly", () => {
    const hostile = '"email":"a@b.co","'.repeat(100_000);
    const started = performance.now();

    findPersonalFields(hostile);

    expect(performance.now() - started).toBeLessThan(1_000);
  });
});
