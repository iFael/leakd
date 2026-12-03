import { describe, expect, it } from "vitest";

import type { CheckOutcome } from "../../check/check-outcome";
import { createCheckContext } from "../../testing/check-context.test-helper";
import { browserProtectionCheck } from "./browser-protection-check";

const PROTECTED = {
  "content-type": "text/html; charset=utf-8",
  "content-security-policy": "default-src 'self'; frame-ancestors 'self'",
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
};

function runWith(headers: Record<string, string>, status = 200): Promise<CheckOutcome> {
  return browserProtectionCheck.run(createCheckContext({ site: { headers, status } }));
}

function problemIds(outcome: CheckOutcome): readonly string[] {
  return outcome.status === "failed" ? outcome.findings.map((finding) => finding.problemId) : [];
}

describe("browser protection", () => {
  it("passes a page with every protection", async () => {
    expect(await runWith(PROTECTED)).toEqual({ status: "passed" });
  });

  it("accepts X-Frame-Options as frame protection", async () => {
    const outcome = await runWith({
      ...PROTECTED,
      "content-security-policy": "default-src 'self'",
      "x-frame-options": "DENY",
    });

    expect(outcome).toEqual({ status: "passed" });
  });

  it("reports every missing protection", async () => {
    const outcome = await runWith({ "content-type": "text/html", "referrer-policy": "unsafe-url" });

    expect(problemIds(outcome)).toEqual([
      "no-frame-protection",
      "no-content-security-policy",
      "no-content-type-protection",
      "weak-referrer-policy",
    ]);
  });

  it("does not apply when the home page is not a page", async () => {
    expect(await runWith({ "content-type": "application/json" })).toEqual({
      status: "not-applicable",
      reason: "feature-not-found",
    });
    expect((await runWith(PROTECTED, 500)).status).toBe("not-applicable");
  });
});
