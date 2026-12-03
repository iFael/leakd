import { describe, expect, it } from "vitest";

import type { CheckOutcome } from "../../check/check-outcome";
import { createCheckContext } from "../../testing/check-context.test-helper";
import type { FakeFailure, FakePage } from "../../testing/fake-clients.test-helper";
import { createFakeWebClient } from "../../testing/fake-clients.test-helper";
import { scripts } from "../../testing/site-snapshot.test-helper";
import { privacyCheck } from "./privacy-check";

const HTML_HEADERS = { "content-type": "text/html" };
const FOOTER = '<footer><a href="/privacidade">Política de privacidade</a></footer>';
const POLICY_WITH_OFFICER =
  "<h1>Política de privacidade</h1><h2>Encarregado</h2><p>dados@loja.exemplo</p>";
const ANALYTICS = '<script async src="https://www.googletagmanager.com/gtag/js?id=G-X"></script>';

interface Scenario {
  readonly html: string;
  readonly code?: string;
  readonly pages?: Record<string, FakePage | FakeFailure>;
}

function runOn({ html, code = "", pages = {} }: Scenario): Promise<CheckOutcome> {
  const { client } = createFakeWebClient(pages);
  const site = { html, status: 200, headers: HTML_HEADERS, scripts: scripts(code) };
  return privacyCheck.run(createCheckContext({ site, web: client }));
}

function summary(outcome: CheckOutcome): readonly string[] {
  if (outcome.status !== "failed") return [];
  return outcome.findings.map((finding) =>
    [finding.problemId, finding.location, finding.evidence].filter(Boolean).join(" | "),
  );
}

describe("privacy policy", () => {
  it("passes a policy that names who takes care of the data", async () => {
    const pages = { "https://app.example/privacidade": { body: POLICY_WITH_OFFICER } };

    expect(await runOn({ html: FOOTER, pages })).toEqual({ status: "passed" });
  });

  it("reports a missing policy and a policy without the data officer", async () => {
    expect(summary(await runOn({ html: "<p>Loja</p>" }))).toEqual(["no-privacy-policy"]);
    const pages = {
      "https://app.example/privacidade": { body: "<h1>Política de privacidade</h1>" },
    };
    expect(summary(await runOn({ html: FOOTER, pages }))).toEqual([
      "no-data-officer | /privacidade",
    ]);
  });

  it("reports a policy link that leads nowhere", async () => {
    const pages = { "https://app.example/privacidade": { status: 404 } };

    expect(summary(await runOn({ html: FOOTER, pages }))).toEqual(["no-privacy-policy"]);
  });

  it("accepts a policy found only in the app code or on another site", async () => {
    expect(await runOn({ html: '<div id="root"></div>', code: 'path: "/privacidade"' })).toEqual({
      status: "passed",
    });
    expect(await runOn({ html: '<a href="https://juridico.exemplo/privacy">x</a>' })).toEqual({
      status: "passed",
    });
  });

  it("does not judge the officer when the policy page is an empty app shell", async () => {
    const pages = { "https://app.example/privacidade": { body: '<div id="root"></div>' } };

    expect(await runOn({ html: FOOTER, pages })).toEqual({ status: "passed" });
  });

  it("cannot pass when the policy page does not answer", async () => {
    const pages = { "https://app.example/privacidade": { failure: "time-limit-reached" } as const };

    expect(await runOn({ html: FOOTER, pages })).toEqual({
      status: "inconclusive",
      reason: "time-limit-reached",
    });
  });
});

describe("trackers before consent", () => {
  it("reports trackers that start before the person accepts", async () => {
    const outcome = await runOn({
      html: `${FOOTER}${ANALYTICS}`,
      code: 'import("https://static.hotjar.com/c/x.js")',
    });

    expect(summary(outcome)).toContain("trackers-without-consent | Google Analytics, Hotjar");
  });

  it("passes trackers behind a consent tool", async () => {
    const pages = { "https://app.example/privacidade": { body: POLICY_WITH_OFFICER } };
    const consent = "<script>gtag('consent', 'default', { analytics_storage: 'denied' })</script>";

    expect(await runOn({ html: `${FOOTER}${consent}${ANALYTICS}`, pages })).toEqual({
      status: "passed",
    });
  });

  it("does not apply to pages that are not HTML", async () => {
    const outcome = await privacyCheck.run(
      createCheckContext({ site: { status: 200, headers: {} } }),
    );

    expect(outcome).toEqual({ status: "not-applicable", reason: "feature-not-found" });
  });
});
