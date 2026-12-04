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

const VERCEL = {
  VERCEL_INTEGRATION_SLUG: "leakd",
  VERCEL_INTEGRATION_CLIENT_ID: "oac_teste",
  VERCEL_INTEGRATION_CLIENT_SECRET: "segredo",
  VERCEL_INTEGRATION_REDIRECT_URI: "https://leakd.test/conectar/vercel/retorno",
};

const SUPABASE = {
  SUPABASE_OAUTH_CLIENT_ID: "cliente-de-teste",
  SUPABASE_OAUTH_CLIENT_SECRET: "segredo",
  SUPABASE_OAUTH_REDIRECT_URI: "https://leakd.test/conectar/supabase/retorno",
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

describe("connectorsFromEnvironment, Vercel", () => {
  it("builds the Vercel connector next to GitHub when its keys are configured", () => {
    const connectors = connectorsFromEnvironment({ ...GITHUB, ...VERCEL }, "link-and-read");

    expect(connectors.map((connector) => connector.id)).toEqual(["github", "vercel"]);
    expect(connectors[1]?.authorizationUrl("e")).toBe(
      "https://vercel.com/integrations/leakd/new?state=e",
    );
  });

  it("needs the Vercel secret even to read, and the return address only to link", () => {
    expect(
      connectorsFromEnvironment({ ...VERCEL, VERCEL_INTEGRATION_CLIENT_SECRET: "" }, "read-only"),
    ).toEqual([]);
    expect(
      connectorsFromEnvironment(
        { ...VERCEL, VERCEL_INTEGRATION_REDIRECT_URI: undefined },
        "link-and-read",
      ),
    ).toEqual([]);
    expect(
      connectorsFromEnvironment(
        { ...VERCEL, VERCEL_INTEGRATION_REDIRECT_URI: undefined },
        "read-only",
      ).map((connector) => connector.id),
    ).toEqual(["vercel"]);
  });
});

describe("connectorsFromEnvironment, Supabase", () => {
  it("builds the Supabase connector after the others when its keys are configured", () => {
    const connectors = connectorsFromEnvironment(
      { ...GITHUB, ...VERCEL, ...SUPABASE },
      "link-and-read",
    );

    expect(connectors.map((connector) => connector.id)).toEqual(["github", "vercel", "supabase"]);
    expect(connectors[2]?.authorizationUrl("e")).toMatch(
      /^https:\/\/api\.supabase\.com\/v1\/oauth\/authorize\?/,
    );
  });

  it("needs the Supabase secret even to read, and the return address only to link", () => {
    const withoutReturn = { ...SUPABASE, SUPABASE_OAUTH_REDIRECT_URI: undefined };

    expect(
      connectorsFromEnvironment({ ...SUPABASE, SUPABASE_OAUTH_CLIENT_SECRET: "" }, "read-only"),
    ).toEqual([]);
    expect(connectorsFromEnvironment(withoutReturn, "link-and-read")).toEqual([]);
    expect(
      connectorsFromEnvironment(withoutReturn, "read-only").map((connector) => connector.id),
    ).toEqual(["supabase"]);
  });
});
