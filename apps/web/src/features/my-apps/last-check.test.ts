import { describe, expect, it } from "vitest";

import { describeLastCheck } from "./last-check";

const NOW = new Date("2026-12-01T12:00:00Z");

function minutesAgo(minutes: number): Date {
  return new Date(NOW.getTime() - minutes * 60_000);
}

describe("describeLastCheck", () => {
  it("describes when the last check happened", () => {
    expect(describeLastCheck(null, NOW)).toBe("nunca verificado");
    expect(describeLastCheck(minutesAgo(0.5), NOW)).toBe("agora mesmo");
    expect(describeLastCheck(minutesAgo(2), NOW)).toBe("há 2 minutos");
    expect(describeLastCheck(minutesAgo(180), NOW)).toBe("há 3 horas");
    expect(describeLastCheck(minutesAgo(60 * 24), NOW)).toBe("ontem");
    expect(describeLastCheck(minutesAgo(60 * 24 * 3), NOW)).toBe("há 3 dias");
  });

  it("does not show a future time when the clocks disagree", () => {
    expect(describeLastCheck(minutesAgo(-5), NOW)).toBe("agora mesmo");
  });
});
