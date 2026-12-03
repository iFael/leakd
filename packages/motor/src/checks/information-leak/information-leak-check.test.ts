import { describe, expect, it } from "vitest";

import type { CheckOutcome } from "../../check/check-outcome";
import { createCheckContext } from "../../testing/check-context.test-helper";
import type { FakePage } from "../../testing/fake-clients.test-helper";
import { createFakeWebClient } from "../../testing/fake-clients.test-helper";
import { MISSING_PAGE_PATH } from "../development-pages/development-page-catalog";
import { informationLeakCheck } from "./information-leak-check";

const MISSING = `https://app.example${MISSING_PAGE_PATH}`;

function runWith(headers: Record<string, string>, errorPage?: FakePage): Promise<CheckOutcome> {
  const { client } = createFakeWebClient(errorPage === undefined ? {} : { [MISSING]: errorPage });
  return informationLeakCheck.run(createCheckContext({ site: { headers }, web: client }));
}

function problems(outcome: CheckOutcome): readonly string[] {
  if (outcome.status !== "failed") return [];
  return outcome.findings.map((finding) => `${finding.problemId} @ ${finding.location ?? ""}`);
}

describe("information leak", () => {
  it("passes a server that hides its version and a simple error page", async () => {
    const outcome = await runWith(
      { server: "nginx", "x-powered-by": "Next.js" },
      { status: 404, body: "Página não encontrada" },
    );

    expect(outcome).toEqual({ status: "passed" });
  });

  it("reports the server version, once", async () => {
    const outcome = await runWith({ server: "Apache/2.4.58 (Ubuntu)", "x-powered-by": "PHP/8.2" });

    expect(problems(outcome)).toEqual(["server-version @ server"]);
  });

  it.each([
    ["Python", 'Traceback (most recent call last):\n  File "app.py"'],
    [
      "Node.js",
      "Error: falhou\n    at Layer.handle (/srv/app/node_modules/express/router.js:95:5)",
    ],
    ["Java", "at com.loja.Controle.pedido(Controle.java:42)"],
    ["PHP", "<b>Warning</b>:  include(x.php) in /var/www/index.php on line <b>12</b>"],
    ["banco", "SQLSTATE[42S02]: Base table or view not found"],
  ])("reports %s details in the error page", async (_name, body) => {
    const outcome = await runWith({}, { status: 500, body });

    expect(problems(outcome)).toEqual([`error-details @ ${MISSING}`]);
  });
});
