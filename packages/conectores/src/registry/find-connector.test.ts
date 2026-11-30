import { describe, expect, it } from "vitest";

import type { Connector } from "../contract/connector";
import { findConnector } from "./find-connector";

function createFakeConnector(id: string): Connector {
  return {
    id,
    displayName: `Plataforma ${id}`,
    accessLevel: "read-only",
    listTargets: () => Promise.resolve({ isSuccess: true, value: [] }),
  };
}

describe("findConnector", () => {
  it("returns the connector with the given id", () => {
    const connectors = [createFakeConnector("first"), createFakeConnector("second")];

    const result = findConnector(connectors, "second");

    expect(result).toEqual({ isSuccess: true, value: connectors[1] });
  });

  it("fails with a reason when no connector has the given id", () => {
    const connectors = [createFakeConnector("first")];

    const result = findConnector(connectors, "missing");

    expect(result).toEqual({ isSuccess: false, reason: "Conector desconhecido: missing" });
  });
});
