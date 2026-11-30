// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { SCANNING_STEPS, STEP_DURATION_IN_MS, ScanningProgress } from "./scanning-progress";

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

function advanceSteps(steps: number): void {
  Array.from({ length: steps }).forEach(() => {
    act(() => {
      vi.advanceTimersByTime(STEP_DURATION_IN_MS);
    });
  });
}

function stepStates(): (string | null)[] {
  return screen.getAllByRole("listitem").map((item) => item.getAttribute("data-state"));
}

describe("ScanningProgress", () => {
  it("starts with the first step running", () => {
    render(<ScanningProgress onFinish={vi.fn()} />);

    expect(stepStates()).toEqual([
      "running",
      "waiting",
      "waiting",
      "waiting",
      "waiting",
      "waiting",
    ]);
  });

  it("moves to the next step after each interval", () => {
    render(<ScanningProgress onFinish={vi.fn()} />);

    advanceSteps(2);

    expect(stepStates().slice(0, 3)).toEqual(["done", "done", "running"]);
  });

  it("calls onFinish once every step is done", () => {
    const onFinish = vi.fn();
    render(<ScanningProgress onFinish={onFinish} />);

    advanceSteps(SCANNING_STEPS.length - 1);
    expect(onFinish).not.toHaveBeenCalled();

    advanceSteps(1);
    expect(onFinish).toHaveBeenCalledTimes(1);
  });
});
