import { describe, expect, it } from "vitest";

import type { Connector } from "../contract/connector";
import type { PlatformId } from "../contract/platform";
import { findConnector } from "./find-connector";

function createFakeConnector(id: PlatformId): Connector {
  const refused = () => Promise.resolve({ isSuccess: false, reason: "access-revoked" } as const);
  return {
    id,
    displayName: `Plataforma ${id}`,
    accessLevel: "read-only",
    authorizationUrl: () => `https://${id}.example/autorizar`,
    completeAuthorization: refused,
    openSession: refused,
    disconnect: refused,
  };
}

describe("findConnector", () => {
  it("returns the connector of the platform", () => {
    const connectors = [createFakeConnector("github"), createFakeConnector("vercel")];

    expect(findConnector(connectors, "vercel")).toBe(connectors[1]);
  });

  it("returns nothing when the platform has no connector", () => {
    expect(findConnector([createFakeConnector("github")], "supabase")).toBeUndefined();
  });
});
