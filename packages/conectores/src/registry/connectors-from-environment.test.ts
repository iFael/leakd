import { generateKeyPairSync } from "node:crypto";

import { describe, expect, it } from "vitest";

import { connectorsFromEnvironment } from "./connectors-from-environment";

const GITHUB = {
  GITHUB_APP_SLUG: "leakd-app",
  GITHUB_APP_CLIENT_ID: "Iv1.teste",
  GITHUB_APP_CLIENT_SECRET: "segredo",
  GITHUB_APP_PRIVATE_KEY: generateKeyPairSync("rsa", { modulusLength: 2048 })
    .privateKey.export({ type: "pkcs1", format: "pem" })
    .replaceAll("\n", " "),
};

describe("connectorsFromEnvironment", () => {
  it("builds the GitHub connector when all its keys are configured", () => {
    const [github] = connectorsFromEnvironment(GITHUB, "link-and-read");

    expect(github?.id).toBe("github");
    expect(github?.authorizationUrl("e")).toBe(
      "https://github.com/apps/leakd-app/installations/new?state=e",
    );
  });

  it("leaves a platform out when one of its keys is missing", () => {
    expect(
      connectorsFromEnvironment({ ...GITHUB, GITHUB_APP_PRIVATE_KEY: "" }, "link-and-read"),
    ).toEqual([]);
    expect(
      connectorsFromEnvironment({ ...GITHUB, GITHUB_APP_CLIENT_SECRET: "" }, "link-and-read"),
    ).toEqual([]);
    expect(
      connectorsFromEnvironment({ ...GITHUB, GITHUB_APP_PRIVATE_KEY: "chave" }, "read-only"),
    ).toEqual([]);
    expect(connectorsFromEnvironment({}, "read-only")).toEqual([]);
  });

  it("reads without the secret that links accounts, and refuses to link", async () => {
    const [github] = connectorsFromEnvironment(
      { ...GITHUB, GITHUB_APP_CLIENT_SECRET: undefined },
      "read-only",
    );
    const callback = new Map([
      ["installation_id", "1"],
      ["code", "c"],
    ]);

    expect(github?.id).toBe("github");
    await expect(
      github?.completeAuthorization(callback, new AbortController().signal),
    ).resolves.toEqual({ isSuccess: false, reason: "authorization-refused" });
  });
});
