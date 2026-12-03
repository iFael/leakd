import { describe, expect, it } from "vitest";

import type { CheckOutcome } from "../../check/check-outcome";
import type { DnsClient } from "../../dns/dns-client";
import { fail } from "../../result/result";
import { createCheckContext } from "../../testing/check-context.test-helper";
import type { FakeFailure, FakePage } from "../../testing/fake-clients.test-helper";
import { createFakeDnsRecords, createFakeWebClient } from "../../testing/fake-clients.test-helper";
import { scripts } from "../../testing/site-snapshot.test-helper";
import { abandonedSubdomainCheck } from "./abandoned-subdomain-check";
import { findTakeoverService } from "./takeover-services";

const SITE = "https://www.loja.com.br/";
const CODE = 'fetch("https://blog.loja.com.br/feed"); img.src = "https://fotos.loja.com.br/a.png"';

function runOn(
  dns: DnsClient,
  pages: Record<string, FakePage | FakeFailure> = {},
): Promise<CheckOutcome> {
  const { client } = createFakeWebClient(pages);
  const site = { url: SITE, scripts: scripts(CODE) };
  return abandonedSubdomainCheck.run(createCheckContext({ site, dns, web: client }));
}

function summary(outcome: CheckOutcome): readonly string[] {
  if (outcome.status !== "failed") return [];
  return outcome.findings.map((finding) => `${finding.location ?? ""} (${finding.evidence ?? ""})`);
}

describe("abandoned subdomains", () => {
  it("reports a subdomain pointing to a service name that no longer exists", async () => {
    const dns = createFakeDnsRecords({
      "www.loja.com.br A": ["192.0.2.10"],
      "blog.loja.com.br CNAME": ["loja-blog-antigo.azurewebsites.net."],
      "fotos.loja.com.br CNAME": ["cdn.provedor.exemplo."],
    });

    expect(summary(await runOn(dns))).toEqual([
      "blog.loja.com.br (aponta para Microsoft Azure, mas o espaço não existe mais)",
    ]);
  });

  it("confirms by the service's own missing page when the name still exists", async () => {
    const dns = createFakeDnsRecords({
      "blog.loja.com.br CNAME": ["loja.github.io."],
      "loja.github.io A": ["185.199.108.153"],
      "fotos.loja.com.br CNAME": ["fotos-loja.s3.amazonaws.com"],
      "fotos-loja.s3.amazonaws.com A": ["52.0.0.1"],
    });
    const pages = {
      "https://blog.loja.com.br/": { status: 404, body: "There isn't a GitHub Pages site here." },
      "https://fotos.loja.com.br/": { body: "<html>fotos</html>" },
    };

    expect(summary(await runOn(dns, pages))).toEqual([
      "blog.loja.com.br (aponta para GitHub Pages, mas o espaço não existe mais)",
    ]);
  });

  it("passes when the service space exists or has no missing-page sign", async () => {
    const dns = createFakeDnsRecords({
      "blog.loja.com.br CNAME": ["loja.elasticbeanstalk.com"],
      "loja.elasticbeanstalk.com A": ["52.0.0.2"],
    });

    expect(await runOn(dns)).toEqual({ status: "passed" });
  });

  it("does not apply to shared hosting addresses", async () => {
    const outcome = await abandonedSubdomainCheck.run(
      createCheckContext({ site: { url: "https://loja.netlify.app/" } }),
    );

    expect(outcome).toEqual({ status: "not-applicable", reason: "feature-not-found" });
  });
});

describe("abandoned subdomains that cannot be confirmed", () => {
  it("cannot pass when the DNS does not answer", async () => {
    const silent: DnsClient = { resolve: () => Promise.resolve(fail("request-limit-reached")) };

    expect(await runOn(silent)).toEqual({
      status: "inconclusive",
      reason: "request-limit-reached",
    });
  });

  it("cannot pass when the service address or page does not answer", async () => {
    const records = createFakeDnsRecords({
      "blog.loja.com.br CNAME": ["loja.github.io"],
      "loja.github.io A": ["185.199.108.153"],
      "fotos.loja.com.br CNAME": ["x.trafficmanager.net"],
    });
    const dns: DnsClient = {
      resolve: (name, type, signal) =>
        name === "x.trafficmanager.net"
          ? Promise.resolve(fail("unreachable"))
          : records.resolve(name, type, signal),
    };

    expect(
      await runOn(dns, { "https://blog.loja.com.br/": { failure: "time-limit-reached" } }),
    ).toEqual({
      status: "inconclusive",
      reason: "time-limit-reached",
    });
  });

  it("knows the services by the end of the address only", () => {
    expect(findTakeoverService("bucket.s3-website-us-east-1.amazonaws.com.")?.name).toBe(
      "Amazon S3",
    );
    expect(findTakeoverService("meu-lb.elb.amazonaws.com")).toBeUndefined();
    expect(findTakeoverService("github.io.loja.com")).toBeUndefined();
  });
});
