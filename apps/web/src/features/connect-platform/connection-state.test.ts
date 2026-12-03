import { describe, expect, it } from "vitest";

import { createConnectionState, isSameState } from "./connection-state";

describe("connection state", () => {
  it("creates a different long state each time", () => {
    const first = createConnectionState();

    expect(first).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(createConnectionState()).not.toBe(first);
  });

  it("accepts only the same state", () => {
    const state = createConnectionState();

    expect(isSameState(state, state)).toBe(true);
    expect(isSameState(state, `${state}x`)).toBe(false);
    expect(isSameState(state, createConnectionState())).toBe(false);
    expect(isSameState(undefined, state)).toBe(false);
    expect(isSameState(state, null)).toBe(false);
  });
});
