import { describe, expect, it } from "vitest";

import type { CheckOutcome } from "../../check/check-outcome";
import { createCheckContext } from "../../testing/check-context.test-helper";
import { scriptIntegrityCheck } from "./script-integrity-check";

const JQUERY = "https://code.jquery.com/jquery-3.7.1.min.js";
const CHART = "https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js";

function runOn(html: string): Promise<CheckOutcome> {
  return scriptIntegrityCheck.run(createCheckContext({ site: { html } }));
}

function locations(outcome: CheckOutcome): readonly (string | undefined)[] {
  return outcome.status === "failed" ? outcome.findings.map((finding) => finding.location) : [];
}

describe("script integrity", () => {
  it("reports library scripts from other sites without the integrity lock", async () => {
    const outcome = await runOn(
      `<script src="${JQUERY}"></script><script src="${CHART}" integrity="  "></script>`,
    );

    expect(locations(outcome)).toEqual([JQUERY, CHART]);
  });

  it("passes when every library script has the lock", async () => {
    const outcome = await runOn(
      `<script src="${JQUERY}" integrity="sha384-exemplo" crossorigin="anonymous"></script>`,
    );

    expect(outcome).toEqual({ status: "passed" });
  });

  it("leaves out the app's own scripts and services that change by themselves", async () => {
    const outcome = await runOn(
      [
        '<script src="/app.js"></script>',
        '<script src="https://js.stripe.com/v3/"></script>',
        '<script src="https://www.googletagmanager.com/gtag/js?id=G-EXEMPLO"></script>',
        '<script src="http://[broken"></script><script>inline()</script>',
      ].join(""),
    );

    expect(outcome).toEqual({ status: "not-applicable", reason: "feature-not-found" });
  });

  it("lists only the first few scripts without the lock", async () => {
    const html = Array.from(
      { length: 8 },
      (_, index) => `<script src="https://unpkg.com/lib${String(index)}@1.0.0"></script>`,
    ).join("");

    expect(locations(await runOn(html))).toHaveLength(5);
  });
});
