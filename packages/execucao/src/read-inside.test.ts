import type { Connector, ConnectorResult, PlatformSession } from "@leakd/conectores";
import type { AppSource, ConnectionDesk, StoredConnection } from "@leakd/dados/motor";
import type { CodeSource } from "@leakd/motor";
import { describe, expect, it } from "vitest";

import { createInsideReader, readCodeVersion } from "./read-inside";

const CODE: CodeSource = {
  projectLabel: "ana/loja",
  files: [],
  recentChanges: [],
  skippedFiles: 0,
};
const signal = new AbortController().signal;

function connection(platform: StoredConnection["platform"]): StoredConnection {
  return {
    id: `c-${platform}`,
    ownerId: "ana",
    platform,
    externalAccountId: "1",
    accountLabel: "ana",
    access: "acesso-antigo",
  };
}

function source(platform: StoredConnection["platform"], kind: AppSource["kind"]): AppSource {
  return {
    kind,
    externalProjectId: "9001",
    projectLabel: "ana/loja",
    connection: connection(platform),
  };
}

function fakeDesk(sources: readonly AppSource[] | "unavailable") {
  const renewed: string[] = [];
  const unused = () => Promise.resolve({ isSuccess: false, reason: "não usado" } as const);
  const desk: ConnectionDesk = {
    listAppSources: () =>
      Promise.resolve(
        sources === "unavailable"
          ? { isSuccess: false, reason: "fora do ar" }
          : { isSuccess: true, value: sources },
      ),
    renewAccess: (_connection, access) => {
      renewed.push(access);
      return Promise.resolve({ isSuccess: true, value: null });
    },
    saveConnection: unused,
    getConnection: unused,
    removeConnection: unused,
    linkAppSource: unused,
    unlinkAppSource: unused,
    listConnections: unused,
  };
  return { desk, renewed };
}

function fakeGithub(session: ConnectorResult<PlatformSession<"github">>): Connector<"github"> {
  return {
    id: "github",
    displayName: "GitHub",
    accessLevel: "read-only",
    authorizationUrl: () => "https://github.example/autorizar",
    completeAuthorization: () => Promise.resolve({ isSuccess: false, reason: "access-revoked" }),
    openSession: () => Promise.resolve(session),
    disconnect: () => Promise.resolve({ isSuccess: true, value: null }),
  };
}

function sessionReading(
  reading: ConnectorResult<CodeSource>,
  renewedAccess: string | null = null,
): ConnectorResult<PlatformSession<"github">> {
  return {
    isSuccess: true,
    value: {
      renewedAccess,
      listProjects: () => Promise.resolve({ isSuccess: true, value: [] }),
      read: () => Promise.resolve(reading),
      currentVersion: () => Promise.resolve({ isSuccess: true, value: "v1" }),
    },
  };
}

describe("createInsideReader", () => {
  it("reads each linked project through its connector", async () => {
    const { desk } = fakeDesk([source("github", "code")]);
    const connectors = [fakeGithub(sessionReading({ isSuccess: true, value: CODE }))];

    await expect(createInsideReader("app", { connectors, desk })(signal)).resolves.toEqual({
      code: CODE,
    });
  });

  it("reads nothing when no platform is linked", async () => {
    const { desk } = fakeDesk([]);

    await expect(createInsideReader("app", { connectors: [], desk })(signal)).resolves.toEqual({});
  });

  it("keeps the new access before reading, when the platform renews it", async () => {
    const { desk, renewed } = fakeDesk([source("github", "code")]);
    const connectors = [fakeGithub(sessionReading({ isSuccess: true, value: CODE }, "novo"))];

    await createInsideReader("app", { connectors, desk })(signal);

    expect(renewed).toEqual(["novo"]);
  });
});

describe("createInsideReader when something fails", () => {
  it.each([
    ["the session does not open", fakeGithub({ isSuccess: false, reason: "access-revoked" })],
    [
      "the project cannot be read",
      fakeGithub(sessionReading({ isSuccess: false, reason: "too-large" })),
    ],
  ])("marks the code as unreadable when %s", async (_case, connector) => {
    const { desk } = fakeDesk([source("github", "code")]);

    await expect(
      createInsideReader("app", { connectors: [connector], desk })(signal),
    ).resolves.toEqual({ unreadable: ["code"] });
  });

  it("marks as unreadable a platform without connector or used for the wrong reading", async () => {
    const { desk } = fakeDesk([source("supabase", "database"), source("github", "hosting")]);
    const connectors = [fakeGithub(sessionReading({ isSuccess: true, value: CODE }))];

    await expect(createInsideReader("app", { connectors, desk })(signal)).resolves.toEqual({
      unreadable: ["database", "hosting"],
    });
  });

  it("never lets an inside check pass when it cannot know what is linked", async () => {
    const { desk } = fakeDesk("unavailable");

    await expect(createInsideReader("app", { connectors: [], desk })(signal)).resolves.toEqual({
      unreadable: ["code", "hosting", "database"],
    });
  });
});

describe("readCodeVersion", () => {
  it("asks the platform for the version of the linked code, without reading it", async () => {
    const { desk } = fakeDesk([source("github", "code")]);
    const connectors = [fakeGithub(sessionReading({ isSuccess: true, value: CODE }))];

    await expect(readCodeVersion("app", { connectors, desk }, signal)).resolves.toBe("v1");
  });

  it("gives nothing without code linked, without connector or when the session fails", async () => {
    const noCode = fakeDesk([]).desk;
    const linked = fakeDesk([source("github", "code")]).desk;
    const refused = [fakeGithub({ isSuccess: false, reason: "access-revoked" })];

    await expect(readCodeVersion("app", { connectors: [], desk: noCode }, signal)).resolves.toBe(
      undefined,
    );
    await expect(readCodeVersion("app", { connectors: [], desk: linked }, signal)).resolves.toBe(
      undefined,
    );
    await expect(
      readCodeVersion("app", { connectors: refused, desk: linked }, signal),
    ).resolves.toBeUndefined();
    await expect(
      readCodeVersion("app", { connectors: refused, desk: fakeDesk("unavailable").desk }, signal),
    ).resolves.toBeUndefined();
  });
});
