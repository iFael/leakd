import { describe, expect, it } from "vitest";

import { findNewProblems } from "./new-problems";
import { runInPool } from "./run-in-pool";

const finding = (problemId: string, severity: string, location?: string) => ({
  checkId: "check",
  problemId,
  severity,
  title: `Título ${problemId}`,
  ...(location === undefined ? {} : { location }),
});

describe("findNewProblems", () => {
  it("finds only what was not there before, the most serious first", () => {
    const previous = [finding("a", "low"), finding("b", "high", "/x.js")];
    const current = [
      finding("a", "low"),
      finding("b", "high", "/y.js"),
      finding("c", "critical"),
      "lixo",
      { checkId: "c", problemId: "d", severity: "nenhuma", title: "x" },
    ];

    expect(findNewProblems(previous, current)).toEqual([
      { title: "Título c", severity: "critical" },
      { title: "Título b", severity: "high" },
    ]);
  });

  it("calls nothing new on the first analysis", () => {
    expect(findNewProblems(null, [finding("a", "high")])).toEqual([]);
  });
});

describe("runInPool", () => {
  it("runs every item without passing the limit", async () => {
    let running = 0;
    let peak = 0;
    const done: number[] = [];

    await runInPool([1, 2, 3, 4, 5], 2, async (item) => {
      running += 1;
      peak = Math.max(peak, running);
      await new Promise((resolve) => setTimeout(resolve, 1));
      done.push(item);
      running -= 1;
    });

    expect(done.sort()).toEqual([1, 2, 3, 4, 5]);
    expect(peak).toBe(2);
  });
});
