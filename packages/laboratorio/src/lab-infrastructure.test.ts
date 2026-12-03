import { afterEach, describe, expect, it } from "vitest";

import { createLabDnsClient } from "./lab-dns";
import type { LabSite } from "./lab-site";
import type { RunningLabSite } from "./start-lab-site";
import { startLabSite } from "./start-lab-site";

const SITE: LabSite = {
  name: "infra",
  description: "Site para testar o próprio laboratório",
  pages: { "/": { body: "oi" }, "/vazia": { status: 204 } },
  dns: { TXT: ["leakd-verificacao=abc"] },
  expectedTechnologies: [],
  expectedFindings: [],
};

const signal = new AbortController().signal;
const running: RunningLabSite[] = [];

afterEach(async () => {
  await Promise.all(running.splice(0).map((lab) => lab.close()));
});

describe("lab site", () => {
  it("answers 404 for a path it does not have, and no body for HEAD", async () => {
    const lab = await startLabSite(SITE);
    running.push(lab);

    const missing = await fetch(new URL("/nada", lab.url));
    const head = await fetch(lab.url, { method: "HEAD" });
    const empty = await fetch(new URL("/vazia", lab.url));

    expect(missing.status).toBe(404);
    expect(await head.text()).toBe("");
    expect(empty.status).toBe(204);
    expect(lab.requestedPaths).toEqual(["/nada", "/", "/vazia"]);
  });
});

describe("lab DNS", () => {
  it("answers only for the lab site, with the records it declares", async () => {
    const dns = createLabDnsClient(SITE, "127.0.0.1");

    expect(await dns.resolve("127.0.0.1", "TXT", signal)).toEqual({
      isSuccess: true,
      value: ["leakd-verificacao=abc"],
    });
    expect(await dns.resolve("127.0.0.1", "MX", signal)).toEqual({ isSuccess: true, value: [] });
    expect(await dns.resolve("outro.exemplo", "A", signal)).toEqual({
      isSuccess: false,
      reason: "name-not-found",
    });
  });
});
