import { describe, expect, it } from "vitest";

import { ACCOUNT_ERRORS, createAccountStore } from "./account-store";
import { NOT_SIGNED_IN } from "./current-person";
import { createFakeClient } from "./fake-client.test-helper";

const ANA = { sub: "pessoa-1", email: "ana@exemplo.com" };
const ANA_ROW = {
  id: "pessoa-1",
  display_name: "Ana",
  has_seen_welcome: false,
  created_at: "",
  alert_new_problem_email: true,
  alert_weekly_summary: false,
};
const ANA_ALERTS = { newProblemEmail: true, weeklySummary: false };

describe("createAccountStore: reading", () => {
  it("reads the account of whoever signed in, with the login e-mail", async () => {
    const { client, calls } = createFakeClient({
      claims: ANA,
      answer: { data: ANA_ROW, error: null },
    });

    const result = await createAccountStore(client).getCurrentAccount();

    expect(result).toEqual({
      isSuccess: true,
      value: {
        id: "pessoa-1",
        displayName: "Ana",
        email: "ana@exemplo.com",
        hasSeenWelcome: false,
        alerts: ANA_ALERTS,
      },
    });
    expect(calls[0]?.table).toBe("profiles");
    expect(calls[0]?.steps).toContainEqual(["eq", "id", "pessoa-1"]);
  });

  it("fails without a login, without asking the database", async () => {
    const { client, calls } = createFakeClient();

    const result = await createAccountStore(client).getCurrentAccount();

    expect(result).toEqual({ isSuccess: false, reason: NOT_SIGNED_IN });
    expect(calls).toHaveLength(0);
  });

  it("tells when the account is missing or the database fails", async () => {
    const missing = createFakeClient({ claims: ANA });
    const broken = createFakeClient({ claims: ANA, answer: { data: null, error: new Error() } });

    expect(await createAccountStore(missing.client).getCurrentAccount()).toEqual({
      isSuccess: false,
      reason: ACCOUNT_ERRORS.notFound,
    });
    expect(await createAccountStore(broken.client).getCurrentAccount()).toEqual({
      isSuccess: false,
      reason: ACCOUNT_ERRORS.unavailable,
    });
  });
});

describe("createAccountStore: e-mail", () => {
  it("treats a login without e-mail as an empty e-mail", async () => {
    const { client } = createFakeClient({
      claims: { sub: "pessoa-1" },
      answer: { data: ANA_ROW, error: null },
    });

    const result = await createAccountStore(client).getCurrentAccount();

    expect(result.isSuccess && result.value.email).toBe("");
  });
});

describe("createAccountStore: changing", () => {
  it("saves the trimmed name only in the person's own account", async () => {
    const { client, calls } = createFakeClient({
      claims: ANA,
      answer: { data: { ...ANA_ROW, display_name: "Ana Souza" }, error: null },
    });

    const result = await createAccountStore(client).updateDisplayName("  Ana Souza  ");

    expect(result.isSuccess && result.value.displayName).toBe("Ana Souza");
    expect(calls[0]?.steps).toContainEqual(["update", { display_name: "Ana Souza" }]);
    expect(calls[0]?.steps).toContainEqual(["eq", "id", "pessoa-1"]);
  });

  it("refuses a name that is too long", async () => {
    const { client, calls } = createFakeClient({ claims: ANA });

    const result = await createAccountStore(client).updateDisplayName("a".repeat(101));

    expect(result).toEqual({ isSuccess: false, reason: ACCOUNT_ERRORS.invalidName });
    expect(calls).toHaveLength(0);
  });

  it("marks the welcome as seen", async () => {
    const { client, calls } = createFakeClient({
      claims: ANA,
      answer: { data: { ...ANA_ROW, has_seen_welcome: true }, error: null },
    });

    const result = await createAccountStore(client).markWelcomeAsSeen();

    expect(result.isSuccess && result.value.hasSeenWelcome).toBe(true);
    expect(calls[0]?.steps).toContainEqual(["update", { has_seen_welcome: true }]);
  });

  it("does not change anything without a login", async () => {
    const { client } = createFakeClient();

    expect(await createAccountStore(client).markWelcomeAsSeen()).toEqual({
      isSuccess: false,
      reason: NOT_SIGNED_IN,
    });
  });
});

describe("createAccountStore: deleting", () => {
  it("asks the database to delete the person's own account", async () => {
    const { client, calls } = createFakeClient({ claims: ANA });

    expect(await createAccountStore(client).deleteAccount()).toEqual({
      isSuccess: true,
      value: null,
    });
    expect(calls).toEqual([{ table: "rpc:delete_own_account", steps: [] }]);
  });

  it("tells when the account could not be deleted", async () => {
    const { client } = createFakeClient({ answer: { data: null, error: new Error() } });

    expect(await createAccountStore(client).deleteAccount()).toEqual({
      isSuccess: false,
      reason: ACCOUNT_ERRORS.unavailable,
    });
  });
});

describe("createAccountStore: alerts", () => {
  it.each([
    ["newProblemEmail", "alert_new_problem_email"],
    ["weeklySummary", "alert_weekly_summary"],
  ] as const)("turns the %s alert on or off in its own column", async (alert, column) => {
    const { client, calls } = createFakeClient({
      claims: ANA,
      answer: { data: ANA_ROW, error: null },
    });

    const result = await createAccountStore(client).setAlert(alert, false);

    expect(result.isSuccess).toBe(true);
    expect(calls[0]?.steps).toContainEqual(["update", { [column]: false }]);
    expect(calls[0]?.steps).toContainEqual(["eq", "id", "pessoa-1"]);
  });
});
