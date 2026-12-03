import { describe, expect, it, vi } from "vitest";

import { buildConnectors } from "./connectors";

vi.mock("server-only", () => ({}));

const GITHUB = {
  GITHUB_APP_SLUG: "leakd-app",
  GITHUB_APP_CLIENT_ID: "Iv1.teste",
  GITHUB_APP_CLIENT_SECRET: "segredo",
  GITHUB_APP_PRIVATE_KEY: "chave",
};

describe("buildConnectors", () => {
  it("builds the GitHub connector when all its keys are configured", () => {
    const [github] = buildConnectors(GITHUB);

    expect(github?.id).toBe("github");
    expect(github?.authorizationUrl("e")).toBe(
      "https://github.com/apps/leakd-app/installations/new?state=e",
    );
  });

  it("leaves a platform out when one of its keys is missing", () => {
    expect(buildConnectors({ ...GITHUB, GITHUB_APP_PRIVATE_KEY: "" })).toEqual([]);
    expect(buildConnectors({})).toEqual([]);
  });
});
