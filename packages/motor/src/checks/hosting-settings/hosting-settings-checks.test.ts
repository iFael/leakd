import { describe, expect, it } from "vitest";

import type { Check } from "../../check/check";
import type { CheckOutcome } from "../../check/check-outcome";
import type { HostingSource } from "../../inside/inside-sources";
import { createCheckContext } from "../../testing/check-context.test-helper";
import { openPreviewsCheck, publicSourceCheck } from "./hosting-settings-checks";

const PROTECTED: HostingSource = {
  projectLabel: "loja-da-ana",
  domains: ["loja.com.br"],
  isSourcePublic: false,
  arePreviewsPublic: false,
};

function runOn(check: Check, hosting?: HostingSource): Promise<CheckOutcome> {
  return check.run(createCheckContext({ inside: hosting === undefined ? {} : { hosting } }));
}

function summarize(outcome: CheckOutcome): readonly string[] {
  if (outcome.status !== "failed") return [outcome.status];
  return outcome.findings.map((finding) => `${finding.problemId} @ ${finding.location ?? ""}`);
}

describe("hosting public source", () => {
  it("does not apply when the hosting is not connected", async () => {
    expect(await runOn(publicSourceCheck)).toEqual({
      status: "not-applicable",
      reason: "platform-not-connected",
    });
  });

  it("passes when the code and build logs are protected", async () => {
    expect(await runOn(publicSourceCheck, PROTECTED)).toEqual({ status: "passed" });
  });

  it("points to the project when anyone can see the code", async () => {
    const outcome = await runOn(publicSourceCheck, { ...PROTECTED, isSourcePublic: true });

    expect(summarize(outcome)).toEqual(["hosting-source-public @ loja-da-ana"]);
  });
});

describe("hosting open previews", () => {
  it("does not apply when the hosting is not connected", async () => {
    expect((await runOn(openPreviewsCheck)).status).toBe("not-applicable");
  });

  it("passes when the previews ask for a login", async () => {
    expect(await runOn(openPreviewsCheck, PROTECTED)).toEqual({ status: "passed" });
  });

  it("points to the project when the previews open for anyone", async () => {
    const outcome = await runOn(openPreviewsCheck, { ...PROTECTED, arePreviewsPublic: true });

    expect(summarize(outcome)).toEqual(["hosting-previews-open @ loja-da-ana"]);
  });

  it("looks only at its own setting", async () => {
    const outcome = await runOn(openPreviewsCheck, { ...PROTECTED, isSourcePublic: true });

    expect(outcome).toEqual({ status: "passed" });
  });
});
