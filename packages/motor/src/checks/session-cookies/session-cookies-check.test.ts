import { describe, expect, it } from "vitest";

import type { CheckOutcome } from "../../check/check-outcome";
import { createCheckContext } from "../../testing/check-context.test-helper";
import { cookies } from "../../testing/site-snapshot.test-helper";
import { sessionCookiesCheck } from "./session-cookies-check";

function runWith(url: string, ...headers: string[]): Promise<CheckOutcome> {
  return sessionCookiesCheck.run(
    createCheckContext({ site: { url, cookies: cookies(...headers) } }),
  );
}

function problems(outcome: CheckOutcome): readonly string[] {
  if (outcome.status !== "failed") return [];
  return outcome.findings.map((finding) => `${finding.problemId} @ ${finding.location ?? ""}`);
}

describe("session cookies", () => {
  it("passes login cookies with every lock", async () => {
    const outcome = await runWith(
      "https://app.example/",
      "session_id=x; Path=/; Secure; HttpOnly; SameSite=Lax",
      "tema=escuro; Path=/",
    );

    expect(outcome).toEqual({ status: "passed" });
  });

  it("reports each missing lock of each login cookie", async () => {
    const outcome = await runWith(
      "https://app.example/",
      "PHPSESSID=x; Path=/",
      "auth-token=x; Secure; HttpOnly; SameSite=None",
    );

    expect(problems(outcome)).toEqual([
      "session-cookie-not-secure @ PHPSESSID",
      "session-cookie-readable @ PHPSESSID",
      "session-cookie-cross-site @ auth-token",
    ]);
  });

  it("leaves the Secure lock to the HTTPS check on a site without HTTPS", async () => {
    const outcome = await runWith("http://app.example/", "connect.sid=x; HttpOnly");

    expect(outcome).toEqual({ status: "passed" });
  });

  it("does not apply when the page sets no login cookie", async () => {
    expect(await runWith("https://app.example/", "tema=escuro")).toEqual({
      status: "not-applicable",
      reason: "feature-not-found",
    });
  });
});
