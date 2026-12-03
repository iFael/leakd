import type { PlatformSession } from "@leakd/conectores";
import { createAppStore, readCurrentPerson } from "@leakd/dados";
import type { AppStore } from "@leakd/dados";
import type { ConnectionDesk, StoredConnection } from "@leakd/dados/motor";
import { redirect } from "next/navigation";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { openPlatformSession } from "@/features/connections/open-platform-session";
import { getConnectionDesk, getEventLog } from "@/shared/motor/motor-services";

import { afterHostingLink } from "./after-hosting-link";
import { linkProject } from "./link-project-action";
import { LINK_PROJECT_ERRORS } from "./link-project-state";

vi.mock("next/navigation", () => ({ redirect: vi.fn() }));
vi.mock("@/shared/supabase/server-client", () => ({
  createSupabaseServerClient: vi.fn(() => Promise.resolve({})),
}));
vi.mock("@/shared/motor/motor-services", () => ({
  getConnectionDesk: vi.fn(),
  getEventLog: vi.fn(),
  getOwnershipRegistry: vi.fn(),
}));
vi.mock("./after-hosting-link", () => ({ afterHostingLink: vi.fn() }));
vi.mock("@/features/connections/open-platform-session", () => ({ openPlatformSession: vi.fn() }));
vi.mock("@leakd/dados", () => ({ createAppStore: vi.fn(), readCurrentPerson: vi.fn() }));

const CONNECTION_ID = "6f1c2a3b-4d5e-4f60-8a7b-9c0d1e2f3a4b";
const APP_ID = "1a2b3c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d";
const CONNECTION = {
  id: CONNECTION_ID,
  ownerId: "pessoa-1",
  platform: "github",
} as StoredConnection;

const getConnection = vi.fn();
const linkAppSource = vi.fn();
const getApp = vi.fn();
const listProjects = vi.fn();

function form(projectId = "42", appId = APP_ID, connectionId = CONNECTION_ID): FormData {
  const formData = new FormData();
  formData.set("conexao", connectionId);
  formData.set("app", appId);
  formData.set("projeto", projectId);
  return formData;
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(getConnectionDesk).mockReturnValue({
    getConnection,
    linkAppSource,
  } as unknown as ConnectionDesk);
  vi.mocked(getEventLog).mockReturnValue({ record: vi.fn(() => Promise.resolve()) });
  vi.mocked(readCurrentPerson).mockResolvedValue({
    isSuccess: true,
    value: { id: "pessoa-1", email: "" },
  });
  vi.mocked(createAppStore).mockReturnValue({ getApp } as unknown as AppStore);
  vi.mocked(openPlatformSession).mockResolvedValue({
    isSuccess: true,
    value: { listProjects } as unknown as PlatformSession<"github">,
  });
  getConnection.mockResolvedValue({ isSuccess: true, value: CONNECTION });
  getApp.mockResolvedValue({ isSuccess: true, value: { id: APP_ID } });
  listProjects.mockResolvedValue({
    isSuccess: true,
    value: [{ id: "42", label: "ana/loja", domains: [] }],
  });
  linkAppSource.mockResolvedValue({ isSuccess: true, value: null });
});

describe("linkProject", () => {
  it("links the project the platform lists to the person's app", async () => {
    await linkProject({}, form());

    expect(getConnection).toHaveBeenCalledWith("pessoa-1", CONNECTION_ID);
    expect(linkAppSource).toHaveBeenCalledWith({
      appId: APP_ID,
      ownerId: "pessoa-1",
      kind: "code",
      connectionId: CONNECTION_ID,
      externalProjectId: "42",
      projectLabel: "ana/loja",
    });
    expect(redirect).toHaveBeenCalledWith("/meus-apps");
    expect(afterHostingLink).not.toHaveBeenCalled();
  });

  it("tries the proof and the code link after linking a hosting project", async () => {
    getConnection.mockResolvedValueOnce({
      isSuccess: true,
      value: { ...CONNECTION, platform: "vercel" },
    });
    vi.mocked(afterHostingLink).mockResolvedValue({ isProven: true, isCodeLinked: false });

    await linkProject({}, form());

    expect(linkAppSource).toHaveBeenCalledWith(expect.objectContaining({ kind: "hosting" }));
    const [hostingLink] = vi.mocked(afterHostingLink).mock.calls[0] ?? [];
    expect(hostingLink?.ownerId).toBe("pessoa-1");
    expect(hostingLink?.project.id).toBe("42");
    expect(redirect).toHaveBeenCalledWith("/meus-apps");
  });

  it("refuses a project the platform does not list for this account", async () => {
    await expect(linkProject({}, form("999"))).resolves.toEqual({
      errorMessage: LINK_PROJECT_ERRORS.notFound,
    });
    expect(linkAppSource).not.toHaveBeenCalled();
  });
});

describe("linkProject with forged data", () => {
  it("refuses an account or an app that is not the person's", async () => {
    getConnection.mockResolvedValueOnce({ isSuccess: true, value: null });
    await expect(linkProject({}, form())).resolves.toEqual({
      errorMessage: LINK_PROJECT_ERRORS.notFound,
    });
    getApp.mockResolvedValueOnce({ isSuccess: false, reason: "x" });
    await expect(linkProject({}, form())).resolves.toEqual({
      errorMessage: LINK_PROJECT_ERRORS.notFound,
    });
    expect(linkAppSource).not.toHaveBeenCalled();
  });

  it("refuses ids that are not ids", async () => {
    await expect(linkProject({}, form("42", "x' or 1=1"))).resolves.toEqual({
      errorMessage: LINK_PROJECT_ERRORS.missingChoice,
    });
    await expect(linkProject({}, form("42", APP_ID, "nada"))).resolves.toEqual({
      errorMessage: LINK_PROJECT_ERRORS.notFound,
    });
    expect(getConnection).not.toHaveBeenCalled();
  });
});
