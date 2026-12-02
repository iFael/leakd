import { describe, expect, it } from "vitest";

import type { DnsClient, DnsFailure } from "../dns/dns-client";
import { fail } from "../result/result";
import { createFakeDnsClient, createFakeWebClient } from "../technology/fake-clients.test-helper";
import { type OwnershipCheck, verifyOwnership } from "./verify-ownership";

const TOKEN = `lkd-${"ab".repeat(16)}`;
const PROOF_PAGE = `<html><head><meta name="leakd-verificacao" content="${TOKEN}"></head></html>`;
const signal = new AbortController().signal;

function check(overrides: Partial<OwnershipCheck>): OwnershipCheck {
  return {
    address: "https://loja.com.br/produtos",
    token: TOKEN,
    method: "meta-tag",
    web: createFakeWebClient({}).client,
    dns: createFakeDnsClient({}),
    signal,
    ...overrides,
  };
}

function failingDns(reason: DnsFailure): DnsClient {
  return { resolve: () => Promise.resolve(fail(reason)) };
}

describe("verifyOwnership with the page line", () => {
  it("confirms when the home page has the code", async () => {
    const { client, visited } = createFakeWebClient({
      "https://loja.com.br/": { body: PROOF_PAGE },
    });
    await expect(verifyOwnership(check({ web: client }))).resolves.toBe("confirmed");
    // Sempre a página inicial, nunca a página cadastrada.
    expect(visited).toEqual(["https://loja.com.br/"]);
  });

  it("says when the code is missing", async () => {
    const { client } = createFakeWebClient({
      "https://loja.com.br/": { body: "<html><head></head></html>" },
    });
    await expect(verifyOwnership(check({ web: client }))).resolves.toBe("code-not-found");
  });

  it("does not accept a different code", async () => {
    const { client } = createFakeWebClient({
      "https://loja.com.br/": { body: PROOF_PAGE.replace(TOKEN, `lkd-${"cd".repeat(16)}`) },
    });
    await expect(verifyOwnership(check({ web: client }))).resolves.toBe("code-not-found");
  });

  it("says when the site cannot be opened", async () => {
    await expect(verifyOwnership(check({}))).resolves.toBe("app-unreachable");
    const { client } = createFakeWebClient({
      "https://loja.com.br/": { status: 404, body: PROOF_PAGE },
    });
    await expect(verifyOwnership(check({ web: client }))).resolves.toBe("app-unreachable");
  });

  it("does not accept a code found on another site after a redirect", async () => {
    const { client } = createFakeWebClient({
      "https://loja.com.br/": { url: "https://outro-site.com/", body: PROOF_PAGE },
    });
    await expect(verifyOwnership(check({ web: client }))).resolves.toBe("redirected-elsewhere");
  });

  it("accepts the same site with or without www", async () => {
    const { client } = createFakeWebClient({
      "https://loja.com.br/": { url: "https://www.loja.com.br/", body: PROOF_PAGE },
    });
    await expect(verifyOwnership(check({ web: client }))).resolves.toBe("confirmed");
  });
});

describe("verifyOwnership with the domain record", () => {
  it("confirms when the record has the code", async () => {
    const dns = createFakeDnsClient({
      "_leakd.loja.com.br": ["outro=valor", ` leakd-verificacao=${TOKEN.toUpperCase()} `],
    });
    await expect(verifyOwnership(check({ method: "dns-txt", dns }))).resolves.toBe("confirmed");
  });

  it("says when the record has another value", async () => {
    const dns = createFakeDnsClient({ "_leakd.loja.com.br": ["leakd-verificacao=antigo"] });
    await expect(verifyOwnership(check({ method: "dns-txt", dns }))).resolves.toBe(
      "code-not-found",
    );
  });

  it("does not read the record of another name", async () => {
    const dns = createFakeDnsClient({ "loja.com.br": [`leakd-verificacao=${TOKEN}`] });
    await expect(verifyOwnership(check({ method: "dns-txt", dns }))).resolves.toBe(
      "code-not-found",
    );
  });

  it.each(["unreachable", "time-limit-reached", "request-limit-reached", "invalid-name"] as const)(
    "says the domain could not be read when the lookup fails with %s",
    async (reason) => {
      await expect(
        verifyOwnership(check({ method: "dns-txt", dns: failingDns(reason) })),
      ).resolves.toBe("domain-unreachable");
    },
  );
});

describe("verifyOwnership with a bad request", () => {
  it.each([{ token: "lkd-codigo-antigo" }, { token: "" }, { address: "não é endereço" }])(
    "refuses %j without going to the internet",
    async (overrides) => {
      const { client, visited } = createFakeWebClient({});
      await expect(verifyOwnership(check({ web: client, ...overrides }))).resolves.toBe(
        "invalid-request",
      );
      expect(visited).toEqual([]);
    },
  );
});
