import { describe, expect, it } from "vitest";

import { fakeGitHub, json, on, signal, CALLBACK } from "./fake-github.test-helper";

describe("GitHub connector, linking the account", () => {
  it("sends the person to install the app, with the state that ties the return to her", () => {
    const { connector } = fakeGitHub();

    expect(connector.authorizationUrl("estado-1")).toBe(
      "https://github.com/apps/leakd/installations/new?state=estado-1",
    );
  });

  it("links the installation only after GitHub confirms it belongs to the person", async () => {
    const { connector, calls } = fakeGitHub(
      on("POST", "/login/oauth/access_token", () => json({ access_token: "acesso-dela" })),
      on("GET", "/user", () => json({ id: 7, login: "ana" })),
      on("GET", "/user/installations?per_page=100", () =>
        json({ installations: [{ id: 123, account: { id: 7, login: "ana" } }] }),
      ),
      on("DELETE", "/applications/Iv1.teste/token", () => new Response(null, { status: 204 })),
    );

    const grant = await connector.completeAuthorization(CALLBACK, signal);

    expect(grant).toEqual({
      isSuccess: true,
      value: { externalAccountId: "123", accountLabel: "ana", access: null },
    });
    expect(calls.find((call) => call.method === "DELETE")?.body).toBe(
      JSON.stringify({ access_token: "acesso-dela" }),
    );
  });
});

describe("GitHub connector, refusing a link", () => {
  it("refuses an installation the person cannot see, even with a valid code", async () => {
    const { connector } = fakeGitHub(
      on("POST", "/login/oauth/access_token", () => json({ access_token: "acesso-dela" })),
      on("GET", "/user", () => json({ id: 7, login: "ana" })),
      on("GET", "/user/installations?per_page=100", () =>
        json({ installations: [{ id: 999, account: { id: 8, login: "bruno" } }] }),
      ),
    );

    await expect(connector.completeAuthorization(CALLBACK, signal)).resolves.toEqual({
      isSuccess: false,
      reason: "authorization-refused",
    });
  });

  it("refuses an installation the person sees but that is in someone else's account", async () => {
    const { connector, calls } = fakeGitHub(
      on("POST", "/login/oauth/access_token", () => json({ access_token: "acesso-dela" })),
      on("GET", "/user", () => json({ id: 7, login: "ana" })),
      on("GET", "/user/installations?per_page=100", () =>
        json({ installations: [{ id: 123, account: { id: 900, login: "empresa-do-bruno" } }] }),
      ),
      on("DELETE", "/applications/Iv1.teste/token", () => new Response(null, { status: 204 })),
    );

    await expect(connector.completeAuthorization(CALLBACK, signal)).resolves.toEqual({
      isSuccess: false,
      reason: "account-not-owned",
    });
    expect(calls.some((call) => call.method === "DELETE")).toBe(true);
  });
});

describe("GitHub connector, refusing a forged return", () => {
  it("refuses a return with a forged number or without the code", async () => {
    const { connector, calls } = fakeGitHub();
    const forged = new Map([
      ["installation_id", "123/../../x"],
      ["code", "c"],
    ]);

    await expect(connector.completeAuthorization(forged, signal)).resolves.toMatchObject({
      reason: "authorization-refused",
    });
    await expect(
      connector.completeAuthorization(new Map([["installation_id", "123"]]), signal),
    ).resolves.toMatchObject({ reason: "authorization-refused" });
    expect(calls).toEqual([]);
  });

  it("refuses when GitHub does not accept the code", async () => {
    const { connector } = fakeGitHub(
      on("POST", "/login/oauth/access_token", () => json({ error: "bad_verification_code" })),
    );

    await expect(connector.completeAuthorization(CALLBACK, signal)).resolves.toMatchObject({
      reason: "authorization-refused",
    });
  });
});
