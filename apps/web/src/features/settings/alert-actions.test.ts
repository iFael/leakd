import { createAccountStore } from "@leakd/dados";
import type { AccountStore } from "@leakd/dados";
import { describe, expect, it, vi } from "vitest";

import { saveAlert } from "./alert-actions";

vi.mock("@/shared/supabase/server-client", () => ({
  createSupabaseServerClient: vi.fn(() => Promise.resolve({})),
}));
vi.mock("@leakd/dados", () => ({ createAccountStore: vi.fn() }));

function givenStore(isSuccess: boolean): ReturnType<typeof vi.fn> {
  const setAlert = vi.fn(() =>
    Promise.resolve(isSuccess ? { isSuccess } : { isSuccess, reason: "x" }),
  );
  vi.mocked(createAccountStore).mockReturnValue({ setAlert } as unknown as AccountStore);
  return setAlert;
}

describe("saveAlert", () => {
  it("saves the person's choice", async () => {
    const setAlert = givenStore(true);

    await expect(saveAlert("newProblemEmail", false)).resolves.toBe(true);
    expect(setAlert).toHaveBeenCalledWith("newProblemEmail", false);
  });

  it("tells when the database did not save it", async () => {
    givenStore(false);

    await expect(saveAlert("weeklySummary", true)).resolves.toBe(false);
  });

  it("refuses anything that is not one of the alerts", async () => {
    const setAlert = givenStore(true);

    await expect(saveAlert("display_name" as "weeklySummary", true)).resolves.toBe(false);
    await expect(saveAlert("weeklySummary", "sim" as unknown as boolean)).resolves.toBe(false);
    expect(setAlert).not.toHaveBeenCalled();
  });
});
