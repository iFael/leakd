import type { Connector, ConnectorResult, PlatformSession } from "@leakd/conectores";
import type { AppSource, ConnectionDesk, StoredConnection } from "@leakd/dados/motor";
import type { HostingSource } from "@leakd/motor";
import { describe, expect, it } from "vitest";

import { createHostingDomainsReader } from "./read-inside";

const HOSTING: HostingSource = {
  projectLabel: "loja",
  domains: ["loja.com.br"],
  isSourcePublic: false,
  arePreviewsPublic: false,
};
const signal = new AbortController().signal;

const CONNECTION: StoredConnection = {
  id: "c-vercel",
  ownerId: "ana",
  platform: "vercel",
  externalAccountId: "icfg_1",
  accountLabel: "Time da Ana",
  access: null,
};

const HOSTED: AppSource = {
  kind: "hosting",
  externalProjectId: "prj_1",
  projectLabel: "loja",
  connection: CONNECTION,
};

function deskWith(sources: readonly AppSource[] | "unavailable"): ConnectionDesk {
  const unused = () => Promise.resolve({ isSuccess: false, reason: "não usado" } as const);
  return {
    listAppSources: () =>
      Promise.resolve(
        sources === "unavailable"
          ? { isSuccess: false, reason: "fora do ar" }
          : { isSuccess: true, value: sources },
      ),
    renewAccess: unused,
    saveConnection: unused,
    getConnection: unused,
    removeConnection: unused,
    linkAppSource: unused,
    unlinkAppSource: unused,
    listConnections: unused,
  };
}

function vercelReading(reading: ConnectorResult<HostingSource>): Connector<"vercel"> {
  const session: PlatformSession<"vercel"> = {
    renewedAccess: null,
    listProjects: () => Promise.resolve({ isSuccess: true, value: [] }),
    read: () => Promise.resolve(reading),
    currentVersion: () => Promise.resolve({ isSuccess: true, value: "v1" }),
  };
  return {
    id: "vercel",
    displayName: "Vercel",
    accessLevel: "read-only",
    authorizationUrl: () => "https://vercel.example/autorizar",
    completeAuthorization: () => Promise.resolve({ isSuccess: false, reason: "access-revoked" }),
    openSession: () => Promise.resolve({ isSuccess: true, value: session }),
    disconnect: () => Promise.resolve({ isSuccess: true, value: null }),
  };
}

describe("createHostingDomainsReader", () => {
  it("gives the confirmed domains of the hosting project linked to the app", async () => {
    const read = createHostingDomainsReader({
      connectors: [vercelReading({ isSuccess: true, value: HOSTING })],
      desk: deskWith([HOSTED]),
    });

    await expect(read("app", signal)).resolves.toEqual(["loja.com.br"]);
  });

  it("says when the app has no hosting linked", async () => {
    const read = createHostingDomainsReader({ connectors: [], desk: deskWith([]) });

    await expect(read("app", signal)).resolves.toBeNull();
  });

  it("gives nothing when the platform or the links cannot be read now", async () => {
    const failing = createHostingDomainsReader({
      connectors: [vercelReading({ isSuccess: false, reason: "platform-unavailable" })],
      desk: deskWith([HOSTED]),
    });
    const noLinks = createHostingDomainsReader({ connectors: [], desk: deskWith("unavailable") });

    await expect(failing("app", signal)).resolves.toBeUndefined();
    await expect(noLinks("app", signal)).resolves.toBeUndefined();
  });
});
