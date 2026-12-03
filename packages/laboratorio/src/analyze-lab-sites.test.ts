import type { AppAnalysis } from "@leakd/motor";
import { analyzeApp } from "@leakd/motor";
import { afterEach, describe, expect, it } from "vitest";

import { createLabClients } from "./lab-clients.test-helper";
import type { LabSite } from "./lab-site";
import { LAB_SITES } from "./sites/lab-sites";
import type { RunningLabSite } from "./start-lab-site";
import { startLabSite } from "./start-lab-site";

const running: RunningLabSite[] = [];

afterEach(async () => {
  await Promise.all(running.splice(0).map((lab) => lab.close()));
});

async function analyze(site: LabSite): Promise<AppAnalysis> {
  const lab = await startLabSite(site);
  running.push(lab);
  return analyzeApp({
    target: { url: lab.url },
    ...createLabClients(site, lab),
    signal: new AbortController().signal,
  });
}

function foundProblems(analysis: AppAnalysis): readonly string[] {
  if (analysis.status !== "completed") return [`não abriu: ${analysis.reason}`];
  return analysis.reports
    .flatMap((report) => (report.outcome.status === "failed" ? report.outcome.findings : []))
    .map((finding) => `${finding.checkId}/${finding.problemId}`)
    .sort();
}

describe("full analysis, end to end in the lab", () => {
  it.each(LAB_SITES.map((site) => [site.name, site] as const))(
    "finds exactly the problems of %s, and nothing else",
    async (_name, site) => {
      const analysis = await analyze(site);

      expect(foundProblems(analysis)).toEqual([...site.expectedFindings].sort());
    },
  );
});
