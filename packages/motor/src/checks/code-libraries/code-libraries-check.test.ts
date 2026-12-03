import { describe, expect, it, vi } from "vitest";

import type { AdvisoryClient, PackageAdvisory } from "../../advisory/advisory-client";
import type { CheckOutcome } from "../../check/check-outcome";
import type { CodeFile } from "../../inside/inside-sources";
import { createCheckContext } from "../../testing/check-context.test-helper";
import { codeLibrariesCheck } from "./code-libraries-check";

const LOCK: CodeFile = {
  path: "package-lock.json",
  text: JSON.stringify({
    packages: {
      "node_modules/lodash": { version: "4.17.15" },
      "node_modules/next": { version: "15.0.0" },
      "node_modules/minimist": { version: "1.2.0" },
    },
  }),
};

function answering(advisories: readonly PackageAdvisory[]) {
  return vi.fn<AdvisoryClient["findAdvisories"]>(() =>
    Promise.resolve({ isSuccess: true as const, value: advisories }),
  );
}

function runOn(files: CodeFile[], advisories?: AdvisoryClient): Promise<CheckOutcome> {
  return codeLibrariesCheck.run(
    createCheckContext({
      inside: { code: { projectLabel: "ana/loja", files, recentChanges: [], skippedFiles: 0 } },
      ...(advisories === undefined ? {} : { advisories }),
    }),
  );
}

describe("code libraries", () => {
  it("asks about every library and reports the vulnerable ones, worst first", async () => {
    const findAdvisories = answering([
      {
        package: { ecosystem: "npm", name: "minimist", version: "1.2.0" },
        advisoryIds: ["GHSA-1", "CVE-2020-1"],
        severity: "medium",
      },
      {
        package: { ecosystem: "npm", name: "lodash", version: "4.17.15" },
        advisoryIds: ["CVE-2020-8203", "CVE-2021-23337", "GHSA-x", "GHSA-y"],
        severity: "critical",
      },
    ]);

    const outcome = await runOn([LOCK], { findAdvisories });

    expect(findAdvisories.mock.calls[0]?.[0]).toHaveLength(3);
    expect(
      outcome.status === "failed" &&
        outcome.findings.map((f) => [f.problemId, f.evidence, f.location]),
    ).toEqual([
      [
        "vulnerable-dependency-critical",
        "lodash 4.17.15 (CVE-2020-8203, CVE-2021-23337, GHSA-x)",
        "package-lock.json",
      ],
      ["vulnerable-dependency-medium", "minimist 1.2.0 (GHSA-1, CVE-2020-1)", "package-lock.json"],
    ]);
  });

  it("passes when no library has a known flaw", async () => {
    await expect(runOn([LOCK], { findAdvisories: answering([]) })).resolves.toEqual({
      status: "passed",
    });
  });

  it("cannot conclude when the flaw database does not answer", async () => {
    await expect(runOn([LOCK])).resolves.toEqual({
      status: "inconclusive",
      reason: "unexpected-response",
    });
  });
});

describe("code libraries without what it needs", () => {
  it("does not apply without a dependency file or without a repository", async () => {
    await expect(runOn([{ path: "index.html", text: "<html>" }])).resolves.toEqual({
      status: "not-applicable",
      reason: "feature-not-found",
    });
    await expect(codeLibrariesCheck.run(createCheckContext())).resolves.toEqual({
      status: "not-applicable",
      reason: "platform-not-connected",
    });
  });
});
