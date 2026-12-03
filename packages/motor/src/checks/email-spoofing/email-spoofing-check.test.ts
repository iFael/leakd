import { describe, expect, it } from "vitest";

import type { CheckOutcome } from "../../check/check-outcome";
import type { DnsClient } from "../../dns/dns-client";
import { fail } from "../../result/result";
import { createCheckContext } from "../../testing/check-context.test-helper";
import { createFakeDnsRecords } from "../../testing/fake-clients.test-helper";
import { emailSpoofingCheck } from "./email-spoofing-check";

const MAIL = ["10 mx.provedor.exemplo."];

function runOn(dns: DnsClient, url = "https://app.loja.com.br/"): Promise<CheckOutcome> {
  return emailSpoofingCheck.run(createCheckContext({ site: { url }, dns }));
}

function summary(outcome: CheckOutcome): readonly string[] {
  if (outcome.status !== "failed") return [];
  return outcome.findings.map((finding) => `${finding.problemId} @ ${finding.location ?? ""}`);
}

describe("e-mail spoofing", () => {
  it("passes a domain that only lets its own servers send and asks to reject fakes", async () => {
    const dns = createFakeDnsRecords({
      "loja.com.br MX": MAIL,
      "loja.com.br TXT": ['"google-site-verification=x"', '"v=spf1 include:_spf.google.com ~all"'],
      "_dmarc.loja.com.br TXT": ["v=DMARC1; p=reject"],
    });

    expect(await runOn(dns)).toEqual({ status: "passed" });
  });

  it("reports the missing rules on the domain that receives e-mail", async () => {
    const dns = createFakeDnsRecords({ "loja.com.br MX": MAIL }, ["app.loja.com.br"]);

    expect(summary(await runOn(dns))).toEqual(["no-spf @ loja.com.br", "no-dmarc @ loja.com.br"]);
  });

  it("reports rules that let anyone send or only watch", async () => {
    const dns = createFakeDnsRecords({
      "app.loja.com.br MX": MAIL,
      "app.loja.com.br TXT": ["v=spf1 +all"],
      "_dmarc.app.loja.com.br TXT": ["v=DMARC1; p=none; rua=mailto:x@loja.com.br"],
    });

    expect(summary(await runOn(dns))).toEqual([
      "spf-allows-anyone @ app.loja.com.br",
      "dmarc-not-enforced @ app.loja.com.br",
    ]);
  });

  it("does not apply to domains without e-mail, shared hosting or IP addresses", async () => {
    const dns = createFakeDnsRecords({ "loja.com.br TXT": ["v=spf1 -all"] });
    const notApplicable = { status: "not-applicable", reason: "feature-not-found" };

    expect(await runOn(dns)).toEqual(notApplicable);
    expect(await runOn(dns, "https://meu-app.vercel.app/")).toEqual(notApplicable);
    expect(await runOn(dns, "https://10.0.0.1/")).toEqual(notApplicable);
  });
});

describe("e-mail spoofing when the DNS does not answer", () => {
  it("cannot pass when the DNS does not answer", async () => {
    const silent: DnsClient = { resolve: () => Promise.resolve(fail("time-limit-reached")) };

    expect(await runOn(silent)).toEqual({ status: "inconclusive", reason: "time-limit-reached" });
  });

  it("cannot pass when only the DMARC lookup fails", async () => {
    const records = createFakeDnsRecords({ "loja.com.br MX": MAIL });
    const dns: DnsClient = {
      resolve: (name, type, signal) =>
        name.startsWith("_dmarc.")
          ? Promise.resolve(fail("unreachable"))
          : records.resolve(name, type, signal),
    };

    expect(await runOn(dns)).toEqual({ status: "inconclusive", reason: "app-unreachable" });
  });
});
