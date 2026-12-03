import { describe, expect, it } from "vitest";

import type { CheckOutcome } from "../../check/check-outcome";
import { createCheckContext } from "../../testing/check-context.test-helper";
import type { FakeFailure, FakePage } from "../../testing/fake-clients.test-helper";
import { createFakeWebClient } from "../../testing/fake-clients.test-helper";
import { scripts } from "../../testing/site-snapshot.test-helper";
import { openStorageCheck } from "./open-storage-check";

function runOn(
  site: { resourceUrls?: string[]; script?: string },
  technologyIds: string[],
  pages: Record<string, FakePage | FakeFailure>,
): Promise<CheckOutcome> {
  const { client } = createFakeWebClient(pages);
  const context = createCheckContext({
    site: { resourceUrls: site.resourceUrls ?? [], scripts: scripts(site.script ?? "") },
    technologyIds,
    web: client,
  });
  return openStorageCheck.run(context);
}

function summary(outcome: CheckOutcome): readonly string[] {
  if (outcome.status !== "failed") return [];
  return outcome.findings.map((finding) => `${finding.location ?? ""} (${finding.evidence ?? ""})`);
}

interface ListingCase {
  readonly technology: string;
  readonly site: { resourceUrls?: string[]; script?: string };
  readonly listing: string;
  readonly body: string;
  readonly expected: string;
}

const LISTING_CASES: readonly ListingCase[] = [
  {
    technology: "aws-s3",
    site: { resourceUrls: ["https://fotos-loja.s3.sa-east-1.amazonaws.com/capa.jpg"] },
    listing: "https://fotos-loja.s3.amazonaws.com/?list-type=2&max-keys=1",
    body: "<ListBucketResult><Name>fotos-loja</Name></ListBucketResult>",
    expected: "fotos-loja (Amazon S3)",
  },
  {
    technology: "firebase-storage",
    site: { script: 'storageBucket: "meu-app.appspot.com"' },
    listing: "https://firebasestorage.googleapis.com/v0/b/meu-app.appspot.com/o?maxResults=1",
    body: '{"items":[{"name":"x"}]}',
    expected: "meu-app.appspot.com (Firebase Storage)",
  },
  {
    technology: "google-cloud-storage",
    site: { resourceUrls: ["https://storage.googleapis.com/arquivos-loja/capa.jpg"] },
    listing: "https://storage.googleapis.com/storage/v1/b/arquivos-loja/o?maxResults=1",
    body: '{"kind": "storage#objects","items":[]}',
    expected: "arquivos-loja (Google Cloud Storage)",
  },
  {
    technology: "azure-blob-storage",
    site: { resourceUrls: ["https://lojaexemplo.blob.core.windows.net/fotos/capa.jpg"] },
    listing:
      "https://lojaexemplo.blob.core.windows.net/fotos?restype=container&comp=list&maxresults=1",
    body: '<?xml version="1.0"?><EnumerationResults></EnumerationResults>',
    expected: "lojaexemplo.blob.core.windows.net/fotos (Azure Blob Storage)",
  },
];

describe("open storage folders that list their files", () => {
  it.each(LISTING_CASES)("reports a $technology folder", async (testCase) => {
    const outcome = await runOn(testCase.site, [testCase.technology], {
      [testCase.listing]: { body: testCase.body },
    });

    expect(summary(outcome)).toEqual([testCase.expected]);
  });
});

describe("open storage folders that stay closed", () => {
  it("passes a folder that refuses to list", async () => {
    const outcome = await runOn(
      { resourceUrls: ["https://fotos-loja.s3.amazonaws.com/capa.jpg"] },
      ["aws-s3"],
      {
        "https://fotos-loja.s3.amazonaws.com/?list-type=2&max-keys=1": {
          status: 403,
          body: "<Error>AccessDenied</Error>",
        },
      },
    );

    expect(outcome).toEqual({ status: "passed" });
  });

  it("does not conclude when the provider does not answer", async () => {
    const outcome = await runOn(
      { resourceUrls: ["https://fotos-loja.s3.amazonaws.com/capa.jpg"] },
      ["aws-s3"],
      {},
    );

    expect(outcome).toEqual({ status: "inconclusive", reason: "app-unreachable" });
  });

  it("does not apply without a known provider or a folder name", async () => {
    expect(await runOn({}, [], {})).toEqual({
      status: "not-applicable",
      reason: "technology-not-used",
    });
    expect(await runOn({}, ["aws-s3"], {})).toEqual({
      status: "not-applicable",
      reason: "technology-not-used",
    });
  });
});
