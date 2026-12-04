import { verifyOwnership } from "@leakd/motor";
import type * as Motor from "@leakd/motor";
import { describe, expect, it, vi } from "vitest";

import type { InternetClients } from "./internet-clients";
import { createInternetClients } from "./internet-clients";
import { recheckOwnership } from "./recheck-ownership";

vi.mock("@leakd/motor", async (importOriginal) => ({
  ...(await importOriginal<typeof Motor>()),
  verifyOwnership: vi.fn(),
}));

const CLIENTS = {} as InternetClients;
const APP = {
  id: "app-1",
  address: "https://loja.com.br",
  ownership: { token: `lkd-${"0".repeat(32)}`, method: "dns-txt" as const },
};

function fakeRegistry() {
  return {
    recordProof: vi.fn(),
    clearProof: vi.fn(() => Promise.resolve({ isSuccess: true as const, value: null })),
  };
}

describe("recheckOwnership", () => {
  it("keeps going when the code is still there", async () => {
    vi.mocked(verifyOwnership).mockResolvedValue("confirmed");

    await expect(
      recheckOwnership(APP, { clients: CLIENTS, registry: fakeRegistry() }),
    ).resolves.toBe("holds");
    expect(verifyOwnership).toHaveBeenCalledWith(
      expect.objectContaining({ address: APP.address, method: "dns-txt" }),
    );
  });

  it("does not look at an app that was never proven", async () => {
    const app = { ...APP, ownership: { ...APP.ownership, method: null } };

    await expect(
      recheckOwnership(app, { clients: CLIENTS, registry: fakeRegistry() }),
    ).resolves.toBe("not-proven");
    expect(verifyOwnership).not.toHaveBeenCalled();
  });

  it("erases the proof when the code is gone", async () => {
    vi.mocked(verifyOwnership).mockResolvedValue("code-not-found");
    const registry = fakeRegistry();

    await expect(recheckOwnership(APP, { clients: CLIENTS, registry })).resolves.toBe("proof-gone");
    expect(registry.clearProof).toHaveBeenCalledWith("app-1");
  });

  it("keeps the proof when the site now leads somewhere else", async () => {
    vi.mocked(verifyOwnership).mockResolvedValue("redirected-elsewhere");
    const registry = fakeRegistry();

    await expect(recheckOwnership(APP, { clients: CLIENTS, registry })).resolves.toBe("proof-gone");
    expect(registry.clearProof).not.toHaveBeenCalled();
  });

  it("asks to try later when the app could not be checked", async () => {
    vi.mocked(verifyOwnership).mockResolvedValue("app-unreachable");

    await expect(recheckOwnership(APP, { clients: CLIENTS, registry: undefined })).resolves.toBe(
      "unavailable",
    );
  });
});

const HOSTED_APP = { ...APP, ownership: { ...APP.ownership, method: "hosting" as const } };

describe("recheckOwnership, proof by the hosting", () => {
  it("keeps going while the app domain is still in the linked project", async () => {
    const readHostingDomains = vi.fn(() => Promise.resolve(["loja.com.br"]));
    const checkers = { clients: CLIENTS, registry: fakeRegistry(), readHostingDomains };

    await expect(recheckOwnership(HOSTED_APP, checkers)).resolves.toBe("holds");
    expect(readHostingDomains).toHaveBeenCalledWith("app-1", expect.any(AbortSignal));
    expect(verifyOwnership).not.toHaveBeenCalled();
  });

  it("erases the proof when the domain left the project or the hosting was unlinked", async () => {
    for (const domains of [["outra-loja.com.br"], null]) {
      const registry = fakeRegistry();
      const readHostingDomains = vi.fn(() => Promise.resolve(domains));

      await expect(
        recheckOwnership(HOSTED_APP, { clients: CLIENTS, registry, readHostingDomains }),
      ).resolves.toBe("proof-gone");
      expect(registry.clearProof).toHaveBeenCalledWith("app-1");
    }
  });

  it("asks to try later when the hosting could not be read, keeping the proof", async () => {
    const registry = fakeRegistry();
    const readHostingDomains = vi.fn(() => Promise.resolve(undefined));

    await expect(
      recheckOwnership(HOSTED_APP, { clients: CLIENTS, registry, readHostingDomains }),
    ).resolves.toBe("unavailable");
    await expect(recheckOwnership(HOSTED_APP, { clients: CLIENTS, registry })).resolves.toBe(
      "unavailable",
    );
    expect(registry.clearProof).not.toHaveBeenCalled();
  });
});

describe("createInternetClients", () => {
  it("gives the engine a web client, a DNS client and a browser", () => {
    const clients = createInternetClients();

    expect(typeof clients.web.fetch).toBe("function");
    expect(typeof clients.dns.resolve).toBe("function");
    expect(typeof clients.browser.open).toBe("function");
  });
});
