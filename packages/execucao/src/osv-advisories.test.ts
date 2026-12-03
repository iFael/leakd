import { describe, expect, it } from "vitest";

import { createOsvAdvisories } from "./osv-advisories";

const LODASH = { ecosystem: "npm", name: "lodash", version: "4.17.15" } as const;
const REACT = { ecosystem: "npm", name: "react", version: "18.3.1" } as const;

interface Call {
  readonly url: string;
  readonly body: string | undefined;
}

function fakeOsv(answers: Record<string, unknown>) {
  const calls: Call[] = [];
  const fetchPage = (input: string | URL | Request, init?: RequestInit) => {
    const url = input instanceof URL ? input.href : typeof input === "string" ? input : input.url;
    calls.push({ url, body: typeof init?.body === "string" ? init.body : undefined });
    const answer = answers[url];
    return Promise.resolve(
      answer === undefined
        ? new Response("{}", { status: 404 })
        : new Response(JSON.stringify(answer), { status: 200 }),
    );
  };
  return { calls, client: createOsvAdvisories(fetchPage) };
}

const signal = new AbortController().signal;

describe("OSV advisories", () => {
  it("asks only for names and versions and uses the GitHub severity", async () => {
    const { calls, client } = fakeOsv({
      "https://api.osv.dev/v1/querybatch": {
        results: [{ vulns: [{ id: "PYSEC-1" }, { id: "GHSA-aaaa" }] }, {}],
      },
      "https://api.osv.dev/v1/vulns/GHSA-aaaa": { database_specific: { severity: "CRITICAL" } },
    });

    const found = await client.findAdvisories([LODASH, REACT], signal);

    expect(found).toEqual({
      isSuccess: true,
      value: [{ package: LODASH, advisoryIds: ["PYSEC-1", "GHSA-aaaa"], severity: "critical" }],
    });
    expect(JSON.parse(calls[0]?.body ?? "")).toEqual({
      queries: [
        { package: { ecosystem: "npm", name: "lodash" }, version: "4.17.15" },
        { package: { ecosystem: "npm", name: "react" }, version: "18.3.1" },
      ],
    });
  });

  it("counts a flaw without a known severity as medium", async () => {
    const { client } = fakeOsv({
      "https://api.osv.dev/v1/querybatch": { results: [{ vulns: [{ id: "CVE-2020-1" }] }] },
    });

    const found = await client.findAdvisories([LODASH], signal);

    expect(found.isSuccess && found.value[0]?.severity).toBe("medium");
  });

  it("fails when the database does not answer", async () => {
    const { client } = fakeOsv({});

    await expect(client.findAdvisories([LODASH], signal)).resolves.toMatchObject({
      isSuccess: false,
    });
  });
});
