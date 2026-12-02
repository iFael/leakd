import { describe, expect, it } from "vitest";

import { createFakeDnsClient, createFakeWebClient } from "../technology/fake-clients.test-helper";
import { type AnalysisOwnershipCheck, confirmBeforeAnalysis } from "./confirm-before-analysis";

const TOKEN = `lkd-${"ab".repeat(16)}`;
const HOME = "https://loja.com.br/";
const PROOF_PAGE = `<head><meta name="leakd-verificacao" content="${TOKEN}"></head>`;
const signal = new AbortController().signal;

function check(overrides: Partial<AnalysisOwnershipCheck>): AnalysisOwnershipCheck {
  return {
    ownership: { address: "https://loja.com.br", token: TOKEN, method: "meta-tag" },
    web: createFakeWebClient({ [HOME]: { body: PROOF_PAGE } }).client,
    dns: createFakeDnsClient({}),
    signal,
    ...overrides,
  };
}

describe("confirmBeforeAnalysis", () => {
  it("allows the analysis while the proof is still there", async () => {
    await expect(confirmBeforeAnalysis(check({}))).resolves.toBe("allowed");
  });

  it("does not analyze an app that was never proven, without going to the internet", async () => {
    const { client, visited } = createFakeWebClient({});
    const ownership = { address: "https://loja.com.br", token: TOKEN, method: null };
    await expect(confirmBeforeAnalysis(check({ ownership, web: client }))).resolves.toBe(
      "not-proven",
    );
    expect(visited).toEqual([]);
  });

  it("drops the proof when the code was removed", async () => {
    const web = createFakeWebClient({ [HOME]: { body: "<head></head>" } }).client;
    await expect(confirmBeforeAnalysis(check({ web }))).resolves.toBe("proof-lost");
  });

  it("drops the proof when the site now leads somewhere else", async () => {
    const web = createFakeWebClient({
      [HOME]: { url: "https://outro.com/", body: PROOF_PAGE },
    }).client;
    await expect(confirmBeforeAnalysis(check({ web }))).resolves.toBe("proof-lost");
  });

  it("keeps the proof but waits when the site does not answer", async () => {
    const web = createFakeWebClient({}).client;
    await expect(confirmBeforeAnalysis(check({ web }))).resolves.toBe("cannot-confirm");
  });
});

describe("confirmBeforeAnalysis with the domain record", () => {
  it("checks the domain record when that was the proof", async () => {
    const ownership = { address: "https://loja.com.br", token: TOKEN, method: "dns-txt" as const };
    const dns = createFakeDnsClient({ "_leakd.loja.com.br": [`leakd-verificacao=${TOKEN}`] });
    await expect(confirmBeforeAnalysis(check({ ownership, dns }))).resolves.toBe("allowed");
    await expect(confirmBeforeAnalysis(check({ ownership }))).resolves.toBe("proof-lost");
  });

  it("does not analyze with a broken stored proof", async () => {
    const ownership = {
      address: "https://loja.com.br",
      token: "quebrado",
      method: "meta-tag" as const,
    };
    await expect(confirmBeforeAnalysis(check({ ownership }))).resolves.toBe("not-proven");
  });
});
