import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { CheckOutcome } from "../../check/check-outcome";
import { createCheckContext } from "../../testing/check-context.test-helper";
import type { FakeFailure, FakePage } from "../../testing/fake-clients.test-helper";
import { createFakeWebClient } from "../../testing/fake-clients.test-helper";
import { secureConnectionCheck } from "./secure-connection-check";

const SECURE_PAGE = "https://app.example/";
const PLAIN_PAGE = "http://app.example/";
const GOOD_HSTS = { "strict-transport-security": "max-age=63072000; includeSubDomains" };
const NOW = new Date("2026-12-03T12:00:00Z");

function problemIds(outcome: CheckOutcome): readonly string[] {
  return outcome.status === "failed" ? outcome.findings.map((finding) => finding.problemId) : [];
}

function runOn(
  url: string,
  pages: Record<string, FakePage | FakeFailure>,
  headers: Record<string, string> = GOOD_HSTS,
) {
  const { client } = createFakeWebClient(pages);
  return secureConnectionCheck.run(createCheckContext({ site: { url, headers }, web: client }));
}

function certificate(validFrom: string, expiresAt: string) {
  return { validFrom, expiresAt };
}

beforeEach(() => {
  vi.useFakeTimers({ now: NOW });
});

afterEach(() => {
  vi.useRealTimers();
});

describe("secure connection on a site that opened without HTTPS", () => {
  it("reports a site that has no secure version at all", async () => {
    const outcome = await runOn(PLAIN_PAGE, {});

    expect(outcome).toEqual({
      status: "failed",
      findings: [
        {
          checkId: "secure-connection",
          problemId: "no-https",
          severity: "high",
          title: "O site não tem conexão segura (HTTPS)",
          location: "http://app.example",
        },
      ],
    });
  });

  it("reports a secure version that exists but is not used", async () => {
    expect(problemIds(await runOn(PLAIN_PAGE, { [SECURE_PAGE]: {} }))).toEqual([
      "no-https-redirect",
    ]);
  });

  it("reports no HTTPS when the secure address sends people back to http", async () => {
    const outcome = await runOn(PLAIN_PAGE, { [SECURE_PAGE]: { url: PLAIN_PAGE } });

    expect(problemIds(outcome)).toEqual(["no-https"]);
  });

  it("reports a certificate the browsers refuse", async () => {
    const outcome = await runOn(PLAIN_PAGE, { [SECURE_PAGE]: { failure: "invalid-certificate" } });

    expect(problemIds(outcome)).toEqual(["invalid-certificate"]);
  });

  it("does not conclude when the secure address could not be read to the end", async () => {
    const outcome = await runOn(PLAIN_PAGE, { [SECURE_PAGE]: { failure: "time-limit-reached" } });

    expect(outcome).toEqual({ status: "inconclusive", reason: "unexpected-response" });
  });
});

describe("secure connection on a site that opened with HTTPS", () => {
  it("passes a site with a long HSTS and an http version that leads to HTTPS", async () => {
    const outcome = await runOn(SECURE_PAGE, { [PLAIN_PAGE]: { url: SECURE_PAGE } });

    expect(outcome).toEqual({ status: "passed" });
  });

  it("passes when the http version does not exist", async () => {
    expect(await runOn(SECURE_PAGE, {})).toEqual({ status: "passed" });
  });

  it("reports an http version that opens without protection", async () => {
    const outcome = await runOn(SECURE_PAGE, { [PLAIN_PAGE]: {} });

    expect(problemIds(outcome)).toEqual(["no-https-redirect"]);
  });

  it("ignores an http version that only answers with an error", async () => {
    expect(await runOn(SECURE_PAGE, { [PLAIN_PAGE]: { status: 403 } })).toEqual({
      status: "passed",
    });
  });

  it("reports a missing or short HSTS", async () => {
    expect(problemIds(await runOn(SECURE_PAGE, {}, {}))).toEqual(["no-hsts"]);
    const short = { "strict-transport-security": "max-age=86400" };
    expect(problemIds(await runOn(SECURE_PAGE, {}, short))).toEqual(["short-hsts"]);
    const broken = { "strict-transport-security": "includeSubDomains" };
    expect(problemIds(await runOn(SECURE_PAGE, {}, broken))).toEqual(["short-hsts"]);
  });
});

describe("secure connection certificate", () => {
  function runWith(dates: { validFrom: string; expiresAt: string }) {
    const context = createCheckContext({
      site: { url: SECURE_PAGE, headers: GOOD_HSTS, certificate: dates },
    });
    return secureConnectionCheck.run(context);
  }

  it("accepts a 90-day certificate with plenty of time left", async () => {
    const outcome = await runWith(certificate("2026-11-20T00:00:00Z", "2027-02-18T00:00:00Z"));

    expect(outcome).toEqual({ status: "passed" });
  });

  it("reports a 90-day certificate that should already have been renewed", async () => {
    const outcome = await runWith(certificate("2026-09-15T00:00:00Z", "2026-12-14T00:00:00Z"));

    expect(problemIds(outcome)).toEqual(["certificate-expiring"]);
  });

  it("accepts a 6-day certificate in the middle of its life", async () => {
    const outcome = await runWith(certificate("2026-12-01T12:00:00Z", "2026-12-07T12:00:00Z"));

    expect(outcome).toEqual({ status: "passed" });
  });

  it("reports a yearly certificate with less than two weeks left", async () => {
    const outcome = await runWith(certificate("2025-12-10T00:00:00Z", "2026-12-10T00:00:00Z"));

    expect(problemIds(outcome)).toEqual(["certificate-expiring"]);
  });
});
