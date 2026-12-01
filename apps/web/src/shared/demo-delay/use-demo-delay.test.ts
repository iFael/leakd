// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useDemoDelay } from "./use-demo-delay";

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("useDemoDelay", () => {
  it("goes from idle to waiting to done", () => {
    const { result } = renderHook(() => useDemoDelay(1000));
    expect(result.current.state).toBe("idle");

    act(() => {
      result.current.start();
    });
    expect(result.current.state).toBe("waiting");

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(result.current.state).toBe("done");
  });

  it("stops the timer when the screen closes", () => {
    const { result, unmount } = renderHook(() => useDemoDelay(1000));
    act(() => {
      result.current.start();
    });

    unmount();

    expect(vi.getTimerCount()).toBe(0);
  });
});
