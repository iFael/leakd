import { describe, expect, it } from "vitest";

import { ANALYSIS_RECORDER_ERRORS, createAnalysisRecorder } from "./analysis-recorder";
import type { MotorDatabase, MotorRow, MotorValue } from "./motor-database";

const APP_ID = "8d0f6a4e-1111-4222-8333-944455556666";
const OWNER_ID = "1a2b3c4d-1111-4222-8333-944455556666";
const ANALYSIS_ID = "5e6f7a8b-1111-4222-8333-944455556666";

interface Call {
  readonly statement: string;
  readonly values: readonly MotorValue[];
}

function fakeDatabase(answers: {
  changedRows?: number;
  rows?: readonly MotorRow[];
  error?: Error;
}): {
  readonly database: MotorDatabase;
  readonly calls: Call[];
} {
  const calls: Call[] = [];
  const { error } = answers;
  const answer = async <T>(value: T): Promise<T> => {
    if (error !== undefined) throw error;
    return Promise.resolve(value);
  };
  const database: MotorDatabase = {
    execute: (statement, values) => {
      calls.push({ statement, values });
      return answer(answers.changedRows ?? 1);
    },
    queryRows: (statement, values) => {
      calls.push({ statement, values });
      return answer(answers.rows ?? []);
    },
  };
  return { database, calls };
}

describe("analysis recorder: start", () => {
  it("closes a stuck analysis of the app and starts a new one", async () => {
    const { database, calls } = fakeDatabase({ rows: [{ id: ANALYSIS_ID }] });

    await expect(
      createAnalysisRecorder(database).start(APP_ID, OWNER_ID, "person"),
    ).resolves.toEqual({
      isSuccess: true,
      value: ANALYSIS_ID,
    });
    expect(calls.map((call) => call.values)).toEqual([[APP_ID], [APP_ID, OWNER_ID, "person"]]);
    expect(calls[0]?.statement).toMatch(/interval '10 minutes'/);
    expect(calls[1]?.statement).toMatch(/returning id$/);
  });

  it.each([
    ["23505", ANALYSIS_RECORDER_ERRORS.alreadyRunning],
    ["42501", ANALYSIS_RECORDER_ERRORS.notAllowed],
    ["LK429", ANALYSIS_RECORDER_ERRORS.tooMany],
    ["08006", ANALYSIS_RECORDER_ERRORS.unavailable],
  ])("explains the database code %s", async (code, reason) => {
    const { database } = fakeDatabase({ error: Object.assign(new Error("x"), { code }) });

    await expect(
      createAnalysisRecorder(database).start(APP_ID, OWNER_ID, "person"),
    ).resolves.toEqual({
      isSuccess: false,
      reason,
    });
  });

  it("does not trust an answer without the new id", async () => {
    const { database } = fakeDatabase({ rows: [{ id: 7 }] });

    expect(
      (await createAnalysisRecorder(database).start(APP_ID, OWNER_ID, "person")).isSuccess,
    ).toBe(false);
  });
});

describe("analysis recorder: finish", () => {
  it("saves the result as data sent apart from the command", async () => {
    const { database, calls } = fakeDatabase({});
    const result = { score: 82, findings: [{ problemId: "no-hsts" }], reports: [{ checkId: "x" }] };

    await expect(
      createAnalysisRecorder(database).finishCompleted(ANALYSIS_ID, result),
    ).resolves.toEqual({
      isSuccess: true,
      value: null,
    });
    expect(calls[0]?.values).toEqual([
      ANALYSIS_ID,
      "82",
      '[{"problemId":"no-hsts"}]',
      '[{"checkId":"x"}]',
    ]);
    expect(calls[0]?.statement).toMatch(/findings = \$3::text::jsonb, reports = \$4::text::jsonb/);
  });

  it("saves an analysis without a score and one that could not open the app", async () => {
    const { database, calls } = fakeDatabase({});
    const recorder = createAnalysisRecorder(database);

    await recorder.finishCompleted(ANALYSIS_ID, { score: null, findings: [], reports: [] });
    await recorder.finishUnreachable(ANALYSIS_ID, "access-blocked");

    expect(calls.map((call) => call.values[1])).toEqual([null, "access-blocked"]);
  });

  it("fails when the analysis is no longer running or the database is down", async () => {
    const recorder = (answers: Parameters<typeof fakeDatabase>[0]) =>
      createAnalysisRecorder(fakeDatabase(answers).database);

    expect((await recorder({ changedRows: 0 }).finishUnreachable(ANALYSIS_ID, "x")).isSuccess).toBe(
      false,
    );
    expect(
      (await recorder({ error: new Error("caiu") }).finishUnreachable(ANALYSIS_ID, "x")).isSuccess,
    ).toBe(false);
  });
});
