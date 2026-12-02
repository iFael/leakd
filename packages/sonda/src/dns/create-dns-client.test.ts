import { Resolver } from "node:dns/promises";

import { describe, expect, it } from "vitest";

import { createDnsClient, DEFAULT_DNS_LIMITS } from "./create-dns-client";
import type { DnsResolver } from "./dns-resolver";
import { createSystemResolver } from "./dns-resolver";

function dnsError(code: string): Error {
  return Object.assign(new Error(code), { code });
}

const ANSWERS: DnsResolver = {
  resolve4: () => Promise.resolve(["203.0.113.10"]),
  resolve6: () => Promise.resolve(["2001:db8::10"]),
  resolveCname: () => Promise.resolve(["cname.vercel-dns.com"]),
  resolveNs: () => Promise.resolve(["ns1.exemplo.com"]),
  resolveMx: () => Promise.resolve([{ exchange: "mx.exemplo.com", priority: 10 }]),
  resolveTxt: () => Promise.resolve([["v=spf1 ", "-all"]]),
  cancel: () => undefined,
};

function clientWith(resolver: Partial<DnsResolver>, maximumQueries = 10) {
  return createDnsClient({ ...DEFAULT_DNS_LIMITS, maximumQueries }, () => ({
    ...ANSWERS,
    ...resolver,
  }));
}

const signal = new AbortController().signal;

describe("DNS client answers", () => {
  it.each([
    ["A", ["203.0.113.10"]],
    ["AAAA", ["2001:db8::10"]],
    ["CNAME", ["cname.vercel-dns.com"]],
    ["NS", ["ns1.exemplo.com"]],
    ["MX", ["mx.exemplo.com"]],
    ["TXT", ["v=spf1 -all"]],
  ] as const)("reads %s records as text", async (type, records) => {
    expect(await clientWith({}).resolve("exemplo.com", type, signal)).toEqual({
      isSuccess: true,
      value: records,
    });
  });

  it("answers an empty list when the name has no record of that type", async () => {
    const client = clientWith({ resolveCname: () => Promise.reject(dnsError("ENODATA")) });

    expect(await client.resolve("exemplo.com", "CNAME", signal)).toEqual({
      isSuccess: true,
      value: [],
    });
  });

  it.each([
    ["ENOTFOUND", "name-not-found"],
    ["ETIMEOUT", "time-limit-reached"],
    ["ESERVFAIL", "unreachable"],
  ])("turns %s into %s", async (code, reason) => {
    const client = clientWith({ resolve4: () => Promise.reject(dnsError(code)) });

    expect(await client.resolve("exemplo.com", "A", signal)).toEqual({ isSuccess: false, reason });
  });

  it("reports an unexpected error as unreachable", async () => {
    const client = clientWith({ resolve4: () => Promise.reject(new Error("estranho")) });

    expect(await client.resolve("exemplo.com", "A", signal)).toEqual({
      isSuccess: false,
      reason: "unreachable",
    });
  });
});

describe("DNS client protections", () => {
  it("refuses internal names without asking the DNS", async () => {
    let queries = 0;
    const client = createDnsClient(DEFAULT_DNS_LIMITS, () => {
      queries += 1;
      return ANSWERS;
    });

    expect(await client.resolve("localhost", "A", signal)).toEqual({
      isSuccess: false,
      reason: "invalid-name",
    });
    expect(queries).toBe(0);
  });

  it("refuses new queries after the analysis limit", async () => {
    const client = clientWith({}, 1);

    await client.resolve("exemplo.com", "A", signal);

    expect(await client.resolve("exemplo.com", "A", signal)).toEqual({
      isSuccess: false,
      reason: "request-limit-reached",
    });
  });
});

describe("DNS client time limit", () => {
  it("does not start when the time is already over", async () => {
    const controller = new AbortController();
    controller.abort();

    expect(await clientWith({}).resolve("exemplo.com", "A", controller.signal)).toEqual({
      isSuccess: false,
      reason: "time-limit-reached",
    });
  });

  it("cancels a query when the time runs out", async () => {
    const controller = new AbortController();
    let rejectQuery: (error: Error) => void = () => undefined;
    const client = clientWith({
      resolve4: () =>
        new Promise((_resolve, reject) => {
          rejectQuery = reject;
        }),
      cancel: () => {
        rejectQuery(dnsError("ECANCELLED"));
      },
    });

    const pending = client.resolve("exemplo.com", "A", controller.signal);
    controller.abort();

    expect(await pending).toEqual({ isSuccess: false, reason: "time-limit-reached" });
  });
});

describe("the system resolver", () => {
  it("is a fresh Node resolver for each query", () => {
    const first = createSystemResolver(1_000);

    expect(first).toBeInstanceOf(Resolver);
    expect(createSystemResolver(1_000)).not.toBe(first);
    expect(createDnsClient()).toHaveProperty("resolve");
  });
});
