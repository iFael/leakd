import { describe, expect, it } from "vitest";

import { createMonitorDesk, MONITOR_DESK_ERROR } from "./monitor-desk";
import type { MotorDatabase, MotorRow, MotorValue } from "./motor-database";

const OWNER = "1a2b3c4d-1111-4222-8333-944455556666";

function fakeDatabase(rows: readonly MotorRow[], isDown = false) {
  const calls: { statement: string; values: readonly MotorValue[] }[] = [];
  const answer = async <T>(value: T): Promise<T> => {
    if (isDown) throw new Error("caiu");
    return Promise.resolve(value);
  };
  const database: MotorDatabase = {
    execute: (statement, values) => {
      calls.push({ statement, values });
      return answer(1);
    },
    queryRows: (statement, values) => {
      calls.push({ statement, values });
      return answer(rows);
    },
  };
  return { desk: createMonitorDesk(database), calls };
}

describe("monitor desk: due apps", () => {
  it("lists the proven and monitored apps whose week is over", async () => {
    const { desk, calls } = fakeDatabase([
      {
        id: "app-1",
        owner_id: OWNER,
        name: "Loja",
        address: "https://loja.com.br",
        ownership_token: "lkd-x",
        ownership_method: "dns-txt",
      },
      { id: "app-2", owner_id: OWNER, name: "Sem endereço" },
    ]);

    await expect(desk.listDueApps(60)).resolves.toEqual({
      isSuccess: true,
      value: [
        {
          id: "app-1",
          ownerId: OWNER,
          name: "Loja",
          address: "https://loja.com.br",
          ownership: { token: "lkd-x", method: "dns-txt" },
        },
      ],
    });
    expect(calls[0]?.values).toEqual(["60"]);
    expect(calls[0]?.statement).toMatch(/interval '7 days'/);
  });

  it("fails without guessing when the database is down", async () => {
    const { desk } = fakeDatabase([], true);

    await expect(desk.listDueApps(1)).resolves.toEqual({
      isSuccess: false,
      reason: MONITOR_DESK_ERROR,
    });
    expect((await desk.markSummarySent(OWNER)).isSuccess).toBe(false);
  });
});

describe("monitor desk: watched code", () => {
  it("lists the apps with code linked and the version already checked", async () => {
    const app = {
      id: "app-1",
      owner_id: OWNER,
      name: "Loja",
      address: "https://loja.com.br",
      ownership_token: "lkd-x",
      ownership_method: "meta-tag",
    };
    const { desk, calls } = fakeDatabase([
      { ...app, checked_version: "abc" },
      { ...app, id: "app-2", checked_version: null },
    ]);

    const listed = await desk.listWatchedCode(200);

    expect(listed.isSuccess && listed.value.map((found) => found.checkedVersion)).toEqual([
      "abc",
      null,
    ]);
    expect(calls[0]?.statement).toMatch(/kind = 'code'/);
    expect(calls[0]?.statement).toMatch(/status = 'scanning'/);
    expect(calls[0]?.values).toEqual(["200"]);
  });

  it("saves the version of the code it just checked", async () => {
    const { desk, calls } = fakeDatabase([]);

    await expect(desk.saveCheckedVersion("app-1", "abc")).resolves.toEqual({
      isSuccess: true,
      value: null,
    });
    expect(calls[0]?.values).toEqual(["app-1", "abc"]);
  });
});

describe("monitor desk: owner and findings", () => {
  it("reads the owner's contact only when the database gives the e-mail", async () => {
    const withEmail = fakeDatabase([
      { email: "ana@exemplo.com", display_name: "Ana", alert_new_problem_email: true },
    ]);
    const withoutEmail = fakeDatabase([{ email: null, display_name: "Ana" }]);

    await expect(withEmail.desk.getOwnerContact(OWNER)).resolves.toEqual({
      isSuccess: true,
      value: { email: "ana@exemplo.com", displayName: "Ana", wantsNewProblemEmail: true },
    });
    await expect(withoutEmail.desk.getOwnerContact(OWNER)).resolves.toEqual({
      isSuccess: true,
      value: null,
    });
  });

  it("reads the findings of an analysis and of the one before it", async () => {
    const { desk, calls } = fakeDatabase([{ findings: [{ problemId: "x" }] }]);

    await expect(desk.getFindings("a-2")).resolves.toEqual({
      isSuccess: true,
      value: [{ problemId: "x" }],
    });
    await desk.getPreviousFindings("app-1", "a-2");
    expect(calls[1]?.values).toEqual(["app-1", "a-2"]);
    await expect(fakeDatabase([]).desk.getFindings("a-3")).resolves.toEqual({
      isSuccess: true,
      value: null,
    });
  });
});

describe("monitor desk: summary and care", () => {
  it("groups the summary by owner", async () => {
    const { desk } = fakeDatabase([
      {
        owner_id: OWNER,
        email: "ana@exemplo.com",
        display_name: "Ana",
        name: "Blog",
        score: 90,
        analysis_id: "a-1",
      },
      { owner_id: OWNER, email: "ana@exemplo.com", display_name: "Ana", name: "Loja", score: null },
      { owner_id: "outro", email: null, name: "Sem e-mail" },
    ]);

    await expect(desk.listSummaryRecipients()).resolves.toEqual({
      isSuccess: true,
      value: [
        {
          ownerId: OWNER,
          email: "ana@exemplo.com",
          displayName: "Ana",
          apps: [
            { name: "Blog", score: 90, analysisId: "a-1" },
            { name: "Loja", score: null, analysisId: null },
          ],
        },
      ],
    });
  });

  it("marks the summary, prunes old events and counts recent errors", async () => {
    const { desk, calls } = fakeDatabase([{ removed: 4, total: 2 }]);

    await expect(desk.markSummarySent(OWNER)).resolves.toEqual({ isSuccess: true, value: null });
    await expect(desk.pruneEvents()).resolves.toEqual({ isSuccess: true, value: 4 });
    await expect(desk.countErrorsSince(24)).resolves.toEqual({ isSuccess: true, value: 2 });
    expect(calls.map((call) => call.values)).toEqual([[OWNER], [], ["24"]]);
  });
});
