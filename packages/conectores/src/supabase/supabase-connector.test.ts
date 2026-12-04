import { describe, expect, it } from "vitest";

import {
  callTo,
  fakeSupabase,
  formOf,
  GRANT,
  json,
  listProjects,
  on,
  openSession,
  REF,
  signal,
} from "./fake-supabase.test-helper";

const READING = {
  tables: [
    { schema: "public", name: "pedidos", has_row_security: false, is_reachable: true },
    { schema: "public" },
  ],
  policies: [
    {
      schema: "public",
      table_name: "perfis",
      name: "todos leem",
      command: "SELECT",
      roles: ["anon", 7],
      using_expression: "true",
      check_expression: null,
    },
    { schema: "public", table_name: "perfis", name: "estranha", command: "TRUNCATE" },
  ],
  functions: [{ schema: "public", name: "apagar_tudo", runs_as_owner: true, is_callable: true }],
};

const EXPECTED_SOURCE = {
  projectLabel: "Loja",
  tables: [
    { schema: "public", name: "pedidos", hasRowSecurity: false, isReachableByVisitors: true },
  ],
  policies: [
    {
      schema: "public",
      table: "perfis",
      name: "todos leem",
      command: "select",
      roles: ["anon"],
      usingExpression: "true",
      checkExpression: null,
    },
  ],
  functions: [
    { schema: "public", name: "apagar_tudo", runsAsOwner: true, isCallableByVisitors: true },
  ],
  buckets: [
    { name: "fotos", isPublic: true },
    { name: "notas", isPublic: false },
  ],
};

const readOnlyQuery = (reading: unknown): ReturnType<typeof on> =>
  on("POST", `/v1/projects/${REF}/database/query/read-only`, () => json([{ reading }]));
const buckets = on("GET", `/v1/projects/${REF}/storage/buckets`, () =>
  json([{ id: "fotos", name: "fotos", public: true }, { id: "notas" }]),
);

describe("Supabase connector, opening a session", () => {
  it("renews the access and hands back the new renewal when Supabase rotates it", async () => {
    const { session, calls } = await openSession();

    expect(formOf(calls[0])).toEqual({ grant_type: "refresh_token", refresh_token: "renovacao-1" });
    expect(session.renewedAccess).toBeNull();

    const rotated = fakeSupabase(
      on("POST", "/v1/oauth/token", () =>
        json({ access_token: "acesso-curto", refresh_token: "renovacao-2" }),
      ),
    );
    const opened = await rotated.connector.openSession(GRANT, signal);
    expect(opened.isSuccess && opened.value.renewedAccess).toBe("renovacao-2");
  });

  it("treats a refused renewal or a missing access as access taken away", async () => {
    const { connector } = fakeSupabase(on("POST", "/v1/oauth/token", () => json({}, 400)));

    for (const grant of [GRANT, { ...GRANT, access: null }]) {
      await expect(connector.openSession(grant, signal)).resolves.toEqual({
        isSuccess: false,
        reason: "access-revoked",
      });
    }
  });
});

describe("Supabase connector, reading the database rules", () => {
  it("lists only projects with a valid number", async () => {
    const { session } = await openSession(listProjects);

    await expect(session.listProjects()).resolves.toEqual({
      isSuccess: true,
      value: [{ id: REF, label: "Loja", domains: [] }],
    });
  });

  it("reads tables, policies, functions and buckets, dropping what it cannot understand", async () => {
    const { session, calls } = await openSession(listProjects, readOnlyQuery(READING), buckets);

    const read = await session.read(REF);

    expect(read).toEqual({ isSuccess: true, value: EXPECTED_SOURCE });
    const query = callTo(calls, `/v1/projects/${REF}/database/query/read-only`);
    expect(query?.headers.authorization).toBe("Bearer acesso-curto");
  });

  it("also understands the reading when it comes back as text", async () => {
    const { session } = await openSession(
      listProjects,
      readOnlyQuery(JSON.stringify(READING)),
      buckets,
    );

    const read = await session.read(REF);

    expect(read.isSuccess && read.value.tables).toHaveLength(1);
  });

  it("gives the same version while the rules stay the same", async () => {
    const { session } = await openSession(listProjects, readOnlyQuery(READING), buckets);

    const first = await session.currentVersion(REF);
    const second = await session.currentVersion(REF);

    expect(first.isSuccess && first.value).toMatch(/^[0-9a-f]{40}$/);
    expect(second).toEqual(first);
  });
});

describe("Supabase connector, refusing to read", () => {
  it("does not read a project outside the ones the person released", async () => {
    const { session } = await openSession(listProjects, readOnlyQuery(READING), buckets);

    await expect(session.read("zzzzzzzzzzzzzzzzzzzz")).resolves.toEqual({
      isSuccess: false,
      reason: "project-not-found",
    });
  });

  it("refuses a malformed project number without calling Supabase", async () => {
    const { session, calls } = await openSession(listProjects);

    await expect(session.read("../../v1/organizations")).resolves.toEqual({
      isSuccess: false,
      reason: "project-not-found",
    });
    expect(calls).toHaveLength(1);
  });

  it("calls an unreadable answer unexpected", async () => {
    const { session } = await openSession(listProjects, readOnlyQuery("{quebrado"), buckets);

    await expect(session.read(REF)).resolves.toEqual({
      isSuccess: false,
      reason: "unexpected-response",
    });
  });
});

describe("Supabase connector, disconnecting", () => {
  it("revokes the renewal access with the app's pair", async () => {
    const { connector, calls } = fakeSupabase(on("POST", "/v1/oauth/revoke", () => json({})));

    await expect(connector.disconnect(GRANT, signal)).resolves.toEqual({
      isSuccess: true,
      value: null,
    });
    expect(JSON.parse(calls[0]?.body ?? "{}")).toEqual({
      client_id: "cliente-de-teste",
      client_secret: "segredo-de-teste",
      refresh_token: "renovacao-1",
    });
  });

  it("treats an access Supabase no longer knows as already taken away", async () => {
    const { connector } = fakeSupabase(on("POST", "/v1/oauth/revoke", () => json({}, 401)));

    await expect(connector.disconnect(GRANT, signal)).resolves.toEqual({
      isSuccess: false,
      reason: "access-revoked",
    });
  });
});
