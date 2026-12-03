import { describe, expect, it } from "vitest";

import type { CheckOutcome } from "../../check/check-outcome";
import { createCheckContext } from "../../testing/check-context.test-helper";
import { scripts } from "../../testing/site-snapshot.test-helper";
import { compareVersions } from "./compare-versions";
import { vulnerableLibrariesCheck } from "./vulnerable-libraries-check";

function runOn(resourceUrls: string[], ...scriptContents: string[]): Promise<CheckOutcome> {
  return vulnerableLibrariesCheck.run(
    createCheckContext({ site: { resourceUrls, scripts: scripts(...scriptContents) } }),
  );
}

function evidence(outcome: CheckOutcome): readonly string[] {
  return outcome.status === "failed"
    ? outcome.findings.map((finding) => finding.evidence ?? "")
    : [];
}

describe("vulnerable libraries", () => {
  it("reports old versions found in addresses and in file banners", async () => {
    const outcome = await runOn(
      [
        "https://code.jquery.com/jquery-3.4.1.min.js",
        "https://cdnjs.cloudflare.com/ajax/libs/lodash.js/4.17.15/lodash.min.js",
        "https://cdn.jsdelivr.net/npm/bootstrap@4.1.0/dist/js/bootstrap.min.js",
      ],
      "/**\n * @license AngularJS v1.7.9\n */",
    );

    expect(evidence(outcome)).toEqual([
      "jQuery 3.4.1, com a falha CVE-2020-11022 (corrigida na 3.5.0)",
      "Lodash 4.17.15, com a falha CVE-2021-23337 (corrigida na 4.17.21)",
      "Bootstrap 4.1.0, com a falha CVE-2019-8331 (corrigida na 4.3.1)",
      "AngularJS 1.7.9, com a falha CVE-2020-7676 (corrigida na 1.8.0)",
    ]);
  });

  it("passes current versions, in any line of the library", async () => {
    const outcome = await runOn([
      "https://code.jquery.com/jquery-3.7.1.min.js",
      "https://cdn.jsdelivr.net/npm/bootstrap@3.4.1/dist/js/bootstrap.min.js",
      "https://unpkg.com/jquery-ui@1.13.2/dist/jquery-ui.min.js",
    ]);

    expect(outcome).toEqual({ status: "passed" });
  });

  it("does not confuse a library with another that starts with the same name", async () => {
    const outcome = await runOn(["https://unpkg.com/jquery-ui@1.12.1/dist/jquery-ui.min.js"]);

    expect(evidence(outcome)).toEqual([
      "jQuery UI 1.12.1, com a falha CVE-2022-31160 (corrigida na 1.13.2)",
    ]);
  });

  it("does not apply when no known library is visible", async () => {
    expect(await runOn(["https://app.example/app.js"], "console.log(1)")).toEqual({
      status: "not-applicable",
      reason: "feature-not-found",
    });
  });
});

describe("compareVersions", () => {
  it("orders versions number by number", () => {
    expect(compareVersions("3.4.1", "3.5.0")).toBeLessThan(0);
    expect(compareVersions("4.17.21", "4.17.3")).toBeGreaterThan(0);
    expect(compareVersions("1.2", "1.2.0")).toBe(0);
  });
});
