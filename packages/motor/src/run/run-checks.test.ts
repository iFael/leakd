import { UNAVAILABLE_ADVISORIES } from "../advisory/advisory-client";
import { UNAVAILABLE_BROWSER } from "../browser/browser-client";
import { describe, expect, it } from "vitest";

import type { Check, CheckContext } from "../check/check";
import type { CheckOutcome } from "../check/check-outcome";
import { passed } from "../check/check-outcome";
import type { FixGuide } from "../guide/fix-guide";
import { NO_INSIDE_SOURCES } from "../inside/inside-sources";
import { fail } from "../result/result";
import type { DnsClient } from "../dns/dns-client";
import { EMPTY_SNAPSHOT } from "../testing/site-snapshot.test-helper";
import type { WebClient } from "../web/web-client";
import { runChecks } from "./run-checks";

const UNUSED_WEB_CLIENT: WebClient = {
  fetch: () => Promise.resolve(fail("unreachable")),
};

const UNUSED_DNS_CLIENT: DnsClient = {
  resolve: () => Promise.resolve(fail("unreachable")),
};

const GUIDE: FixGuide = {
  explanation: "",
  aiInstruction: "",
  manualIntroduction: "",
  manualCode: "",
  fixedConfirmation: "",
};

function createCheck(id: string, run: (context: CheckContext) => Promise<CheckOutcome>): Check {
  return {
    id,
    title: id,
    category: "connection",
    source: "site",
    references: [],
    problems: [],
    run,
    describeFix: () => GUIDE,
  };
}

function run(checks: Check[], timeLimitPerCheckMs = 1_000, concurrency = 2) {
  return runChecks({
    checks,
    context: {
      target: { url: "https://app.example" },
      web: UNUSED_WEB_CLIENT,
      dns: UNUSED_DNS_CLIENT,
      advisories: UNAVAILABLE_ADVISORIES,
      browser: UNAVAILABLE_BROWSER,
      site: EMPTY_SNAPSHOT,
      technologies: [],
      inside: NO_INSIDE_SOURCES,
    },
    timeLimitPerCheckMs,
    concurrency,
  });
}

describe("runChecks", () => {
  it("returns one report per check, in the same order", async () => {
    const reports = await run([
      createCheck("first", () => Promise.resolve(passed())),
      createCheck("second", () => Promise.resolve(passed())),
      createCheck("third", () => Promise.resolve(passed())),
    ]);

    expect(reports.map((report) => report.checkId)).toEqual(["first", "second", "third"]);
  });

  it("turns a check that breaks into inconclusive without stopping the others", async () => {
    const reports = await run([
      createCheck("broken", () => Promise.reject(new Error("conteúdo do app"))),
      createCheck("working", () => Promise.resolve(passed())),
    ]);

    expect(reports).toEqual([
      { checkId: "broken", outcome: { status: "inconclusive", reason: "unexpected-error" } },
      { checkId: "working", outcome: { status: "passed" } },
    ]);
  });
});

describe("runChecks limits", () => {
  it("stops a check that takes longer than the time limit and warns it to stop", async () => {
    let hasBeenWarnedToStop = false;
    const slowCheck = createCheck(
      "slow",
      ({ signal }) =>
        new Promise(() => {
          signal.addEventListener("abort", () => {
            hasBeenWarnedToStop = true;
          });
        }),
    );

    const reports = await run([slowCheck], 10);

    expect(reports).toEqual([
      { checkId: "slow", outcome: { status: "inconclusive", reason: "time-limit-reached" } },
    ]);
    expect(hasBeenWarnedToStop).toBe(true);
  });

  it("never runs more checks at the same time than allowed", async () => {
    let running = 0;
    let mostAtOnce = 0;
    const countingCheck = (id: string) =>
      createCheck(id, async () => {
        running += 1;
        mostAtOnce = Math.max(mostAtOnce, running);
        await new Promise((resolve) => setTimeout(resolve, 5));
        running -= 1;
        return passed();
      });

    await run(
      [countingCheck("a"), countingCheck("b"), countingCheck("c"), countingCheck("d")],
      1_000,
      2,
    );

    expect(mostAtOnce).toBe(2);
  });

  it("returns no reports when there are no checks", async () => {
    expect(await run([])).toEqual([]);
  });
});
