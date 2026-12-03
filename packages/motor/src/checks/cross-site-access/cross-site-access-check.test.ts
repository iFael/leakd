import { describe, expect, it } from "vitest";

import type { CheckOutcome } from "../../check/check-outcome";
import type { WebRequest } from "../../web/web-client";
import { createCheckContext } from "../../testing/check-context.test-helper";
import { crossSiteAccessCheck, FOREIGN_ORIGIN } from "./cross-site-access-check";

type Answer = (request: WebRequest) => Record<string, string> | "fail";

function runWith(answer: Answer): { outcome: Promise<CheckOutcome>; requests: WebRequest[] } {
  const requests: WebRequest[] = [];
  const context = createCheckContext({
    web: {
      fetch: (request) => {
        requests.push(request);
        const headers = answer(request);
        if (headers === "fail") return Promise.resolve({ isSuccess: false, reason: "unreachable" });
        return Promise.resolve({
          isSuccess: true,
          value: { url: request.url, status: 200, headers, cookies: [], body: "", redirects: [] },
        });
      },
    },
  });
  return { outcome: crossSiteAccessCheck.run(context), requests };
}

function mirror(request: WebRequest): Record<string, string> {
  return {
    "access-control-allow-origin": request.headers?.origin ?? "",
    "access-control-allow-credentials": "true",
  };
}

describe("cross-site access", () => {
  it("passes when other sites get no access", async () => {
    const { outcome, requests } = runWith(() => ({}));

    expect(await outcome).toEqual({ status: "passed" });
    expect(requests.map((request) => request.headers?.origin)).toEqual([
      FOREIGN_ORIGIN,
      "null",
      FOREIGN_ORIGIN,
      "null",
    ]);
  });

  it("reports an address that lets any site in together with the login", async () => {
    const { outcome } = runWith((request) =>
      request.url.endsWith("/api/") ? mirror(request) : {},
    );

    expect(await outcome).toEqual({
      status: "failed",
      findings: [expect.objectContaining({ location: "https://app.example/api/" })],
    });
  });

  it("reports the blank origin trick too", async () => {
    const { outcome } = runWith((request) =>
      request.headers?.origin === "null" && !request.url.endsWith("/api/") ? mirror(request) : {},
    );

    expect((await outcome).status).toBe("failed");
  });

  it("allows a public answer without the login", async () => {
    const { outcome } = runWith(() => ({ "access-control-allow-origin": "*" }));

    expect(await outcome).toEqual({ status: "passed" });
  });

  it("does not conclude when the home page does not answer, but tolerates a missing API", async () => {
    expect(await runWith(() => "fail").outcome).toEqual({
      status: "inconclusive",
      reason: "app-unreachable",
    });
    const apiMissing = runWith((request) => (request.url.endsWith("/api/") ? "fail" : {}));
    expect(await apiMissing.outcome).toEqual({ status: "passed" });
  });
});
