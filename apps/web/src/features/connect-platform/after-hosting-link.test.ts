import type { PlatformProject, PlatformSession } from "@leakd/conectores";
import type { MonitoredApp, OwnershipRegistry } from "@leakd/dados";
import type { AppSource, ConnectionDesk, StoredConnection } from "@leakd/dados/motor";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { openPlatformSession } from "@/features/connections/open-platform-session";

import { afterHostingLink } from "./after-hosting-link";

vi.mock("server-only", () => ({}));
vi.mock("@/features/connections/open-platform-session", () => ({ openPlatformSession: vi.fn() }));

const APP: MonitoredApp = {
  id: "app-1",
  name: "Loja",
  address: "https://www.loja.com.br",
  isMonitored: false,
  createdAt: new Date(0),
  ownership: { token: "lkd-x", method: null, verifiedAt: null },
};
const PROJECT: PlatformProject = {
  id: "prj_1",
  label: "loja",
  domains: [],
  linkedCode: { platform: "github", projectId: "987" },
};
const GITHUB: StoredConnection = {
  id: "c-github",
  ownerId: "ana",
  platform: "github",
  externalAccountId: "1",
  accountLabel: "ana",
  access: null,
};

const read = vi.fn();
const linkAppSource = vi.fn();
const listAppSources = vi.fn();
const listConnections = vi.fn();
const recordProof = vi.fn();
const listRepositories = vi.fn();

const session = { read } as unknown as PlatformSession<"vercel">;
const desk = { linkAppSource, listAppSources, listConnections } as unknown as ConnectionDesk;
const registry = { recordProof } as unknown as OwnershipRegistry;

function link(app: MonitoredApp = APP, project: PlatformProject = PROJECT) {
  return afterHostingLink({ ownerId: "ana", app, project, session }, { desk, registry });
}

beforeEach(() => {
  vi.clearAllMocks();
  read.mockResolvedValue({
    isSuccess: true,
    value: {
      projectLabel: "loja",
      domains: ["loja.com.br"],
      isSourcePublic: false,
      arePreviewsPublic: false,
    },
  });
  recordProof.mockResolvedValue({ isSuccess: true, value: null });
  listAppSources.mockResolvedValue({ isSuccess: true, value: [] });
  listConnections.mockResolvedValue({ isSuccess: true, value: [GITHUB] });
  linkAppSource.mockResolvedValue({ isSuccess: true, value: null });
  listRepositories.mockResolvedValue({
    isSuccess: true,
    value: [{ id: "987", label: "ana/loja", domains: [] }],
  });
  vi.mocked(openPlatformSession).mockResolvedValue({
    isSuccess: true,
    value: { listProjects: listRepositories } as unknown as PlatformSession<"github">,
  });
});

describe("afterHostingLink, proof", () => {
  it("proves the app when its address is one of the project domains", async () => {
    await expect(link()).resolves.toEqual({ isProven: true, isCodeLinked: true });
    expect(recordProof).toHaveBeenCalledWith("app-1", "hosting");
  });

  it("does not prove an app whose address is not in the project", async () => {
    const other = { ...APP, address: "https://outra-loja.com.br" };

    await expect(link(other)).resolves.toMatchObject({ isProven: false });
    expect(recordProof).not.toHaveBeenCalled();
  });

  it("keeps a proof already made another way", async () => {
    const proven = { ...APP, ownership: { ...APP.ownership, method: "meta-tag" as const } };

    await link(proven);

    expect(read).not.toHaveBeenCalled();
    expect(recordProof).not.toHaveBeenCalled();
  });
});

describe("afterHostingLink, code", () => {
  it("links the repository the hosting project points to", async () => {
    await link();

    expect(linkAppSource).toHaveBeenCalledWith({
      appId: "app-1",
      ownerId: "ana",
      kind: "code",
      connectionId: "c-github",
      externalProjectId: "987",
      projectLabel: "ana/loja",
    });
  });

  it("keeps the code the person already linked", async () => {
    const code = { kind: "code" } as AppSource;
    listAppSources.mockResolvedValue({ isSuccess: true, value: [code] });

    await expect(link()).resolves.toMatchObject({ isCodeLinked: false });
    expect(linkAppSource).not.toHaveBeenCalled();
  });

  it("links nothing when the repository is not in an account the person linked", async () => {
    listRepositories.mockResolvedValue({ isSuccess: true, value: [] });

    await expect(link()).resolves.toMatchObject({ isCodeLinked: false });
    const withoutCode: PlatformProject = { id: PROJECT.id, label: PROJECT.label, domains: [] };
    await expect(link(APP, withoutCode)).resolves.toMatchObject({
      isCodeLinked: false,
    });
    expect(linkAppSource).not.toHaveBeenCalled();
  });
});
