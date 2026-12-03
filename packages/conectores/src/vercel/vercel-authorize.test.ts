import { describe, expect, it } from "vitest";

import {
  CALLBACK,
  fakeVercel,
  formOf,
  GRANT,
  issueToken,
  json,
  on,
  SETTINGS,
  signal,
  TOKEN,
} from "./fake-vercel.test-helper";
import { createVercelConnector } from "./vercel-connector";

describe("Vercel connector, linking the account", () => {
  it("sends the person to install the integration, with the state that ties the return to her", () => {
    const { connector } = fakeVercel();

    expect(connector.authorizationUrl("estado-1")).toBe(
      "https://vercel.com/integrations/leakd/new?state=estado-1",
    );
  });

  it("links the installation only after Vercel confirms the code is for it", async () => {
    const { connector, calls } = fakeVercel(
      issueToken,
      on("GET", "/v2/teams/team_1", () => json({ name: "Time da Ana" })),
    );

    const grant = await connector.completeAuthorization(CALLBACK, signal);

    expect(grant).toEqual({ isSuccess: true, value: GRANT });
    expect(formOf(calls[0])).toEqual({
      client_id: "oac_teste",
      client_secret: "segredo-de-teste",
      code: "codigo-da-volta",
      redirect_uri: "https://leakd.test/conectar/vercel/retorno",
    });
  });

  it("names a personal account without asking Vercel for a team", async () => {
    const { connector, calls } = fakeVercel(
      on("POST", "/v2/oauth/access_token", () => json({ ...TOKEN, team_id: null })),
    );

    const grant = await connector.completeAuthorization(CALLBACK, signal);

    expect(grant).toEqual({ isSuccess: true, value: { ...GRANT, accountLabel: "Conta pessoal" } });
    expect(calls).toHaveLength(1);
  });

  it("keeps a generic name when the team name cannot be read", async () => {
    const { connector } = fakeVercel(issueToken);

    const grant = await connector.completeAuthorization(CALLBACK, signal);

    expect(grant).toEqual({ isSuccess: true, value: { ...GRANT, accountLabel: "Time na Vercel" } });
  });
});

describe("Vercel connector, refusing a link", () => {
  it("refuses a return whose installation is not the one the code belongs to", async () => {
    const { connector } = fakeVercel(issueToken);
    const swapped = new Map([...CALLBACK, ["configurationId", "icfg_outra"]]);

    await expect(connector.completeAuthorization(swapped, signal)).resolves.toEqual({
      isSuccess: false,
      reason: "authorization-refused",
    });
  });

  it("refuses a code Vercel does not accept", async () => {
    const { connector } = fakeVercel(
      on("POST", "/v2/oauth/access_token", () => json({ error: "invalid_grant" }, 400)),
    );

    await expect(connector.completeAuthorization(CALLBACK, signal)).resolves.toEqual({
      isSuccess: false,
      reason: "authorization-refused",
    });
  });

  it("refuses a malformed return without calling Vercel", async () => {
    const { connector, calls } = fakeVercel(issueToken);

    const result = await connector.completeAuthorization(
      new Map([...CALLBACK, ["configurationId", "../../v1/x"]]),
      signal,
    );

    expect(result).toEqual({ isSuccess: false, reason: "authorization-refused" });
    expect(calls).toEqual([]);
  });

  it("refuses to link when this server has no return address configured", async () => {
    const connector = createVercelConnector({ ...SETTINGS, redirectUri: null });

    await expect(connector.completeAuthorization(CALLBACK, signal)).resolves.toEqual({
      isSuccess: false,
      reason: "authorization-refused",
    });
  });
});
