import { collectSnapshot, detectTechnologies } from "@leakd/motor";
import { createLabWebClient } from "@leakd/sonda/testing";
import { afterEach, describe, expect, it } from "vitest";

import { createLabDnsClient } from "./lab-dns";
import type { LabSite } from "./lab-site";
import { LAB_SITES } from "./sites/lab-sites";
import type { RunningLabSite } from "./start-lab-site";
import { startLabSite } from "./start-lab-site";

const running: RunningLabSite[] = [];

async function start(site: LabSite): Promise<RunningLabSite> {
  const lab = await startLabSite(site);
  running.push(lab);
  return lab;
}

async function detectIn(site: LabSite, lab: RunningLabSite) {
  const snapshot = await collectSnapshot({
    target: { url: lab.url },
    web: createLabWebClient(),
    dns: createLabDnsClient(site, new URL(lab.url).hostname),
    signal: new AbortController().signal,
  });
  return snapshot.isSuccess ? detectTechnologies(snapshot.value) : undefined;
}

afterEach(async () => {
  await Promise.all(running.splice(0).map((lab) => lab.close()));
});

describe("technology detection, end to end in the lab", () => {
  it.each(LAB_SITES.map((site) => [site.name, site] as const))(
    "finds exactly what %s uses",
    async (_name, site) => {
      const lab = await start(site);

      const detected = await detectIn(site, lab);

      expect(detected?.map((entry) => entry.technology.id)).toEqual(site.expectedTechnologies);
    },
  );

  it("only reads, and only the page and the app's own scripts", async () => {
    const site = LAB_SITES.find((entry) => entry.name === "next-supabase-on-vercel");
    if (site === undefined) throw new Error("Site de exemplo não encontrado");
    const lab = await start(site);

    await detectIn(site, lab);

    expect(lab.requestedPaths).toEqual(["/", "/_next/static/chunks/main-a1b2.js"]);
  });
});
