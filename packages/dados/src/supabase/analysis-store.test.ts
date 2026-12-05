import { describe, expect, it } from "vitest";

import { ANALYSIS_ERRORS, createAnalysisStore } from "./analysis-store";
import { createFakeClient } from "./fake-client.test-helper";

const ROW = {
  id: "analise-1",
  app_id: "app-1",
  owner_id: "pessoa-1",
  status: "completed",
  score: 96,
  findings: [],
  reports: [],
  unreachable_reason: null,
  started_at: "2026-12-01T12:00:00Z",
  finished_at: "2026-12-01T12:03:00Z",
};

describe("createAnalysisStore", () => {
  it("lists the analyses of an app, newest first", async () => {
    const { client, calls } = createFakeClient({ answer: { data: [ROW], error: null } });

    const result = await createAnalysisStore(client).listAnalyses("app-1");

    expect(result.isSuccess && result.value.map((analysis) => analysis.id)).toEqual(["analise-1"]);
    expect(calls[0]?.steps).toContainEqual(["eq", "app_id", "app-1"]);
    expect(calls[0]?.steps).toContainEqual(["order", "started_at", { ascending: false }]);
  });

  it("refuses the whole list when one analysis is strange", async () => {
    const { client } = createFakeClient({
      answer: { data: [ROW, { ...ROW, status: "estranha" }], error: null },
    });

    expect((await createAnalysisStore(client).listAnalyses("app-1")).isSuccess).toBe(false);
  });

  it("gives only the latest analysis, or null before the first one", async () => {
    const checked = createFakeClient({ answer: { data: [ROW], error: null } });
    const fresh = createFakeClient({ answer: { data: [], error: null } });

    const latest = await createAnalysisStore(checked.client).getLatestAnalysis("app-1");

    expect(latest.isSuccess && latest.value).toMatchObject({
      score: 96,
      findings: [],
      reports: [],
    });
    expect(checked.calls[0]?.steps).toContainEqual(["limit", 1]);
    expect(await createAnalysisStore(fresh.client).getLatestAnalysis("app-1")).toEqual({
      isSuccess: true,
      value: null,
    });
  });

  it("tells when the database fails", async () => {
    const { client } = createFakeClient({ answer: { data: null, error: new Error() } });

    expect(await createAnalysisStore(client).getLatestAnalysis("app-1")).toEqual({
      isSuccess: false,
      reason: ANALYSIS_ERRORS.unavailable,
    });
  });
});

describe("createAnalysisStore details", () => {
  it("gives one analysis with everything the result screen shows", async () => {
    const { client, calls } = createFakeClient({ answer: { data: ROW, error: null } });

    const details = await createAnalysisStore(client).getAnalysisDetails("analise-1");

    expect(details.isSuccess && details.value?.id).toBe("analise-1");
    expect(calls[0]?.steps).toContainEqual(["eq", "id", "analise-1"]);
  });

  it("says when the analysis is not the person's or the database is down", async () => {
    const missing = createFakeClient({ answer: { data: null, error: null } });
    const down = createFakeClient({ answer: { data: null, error: { message: "caiu" } } });

    expect(await createAnalysisStore(missing.client).getAnalysisDetails("x")).toEqual({
      isSuccess: true,
      value: null,
    });
    expect((await createAnalysisStore(down.client).getAnalysisDetails("x")).isSuccess).toBe(false);
  });
});
