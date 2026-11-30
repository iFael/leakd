import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { SeverityIndicator } from "./severity-indicator";
import type { SeverityLevel } from "./severity-indicator";

afterEach(cleanup);

const EXPECTED_LABELS: readonly (readonly [SeverityLevel, string])[] = [
  ["critical", "Crítico"],
  ["high", "Grave"],
  ["medium", "Médio"],
  ["low", "Baixo"],
];

describe("SeverityIndicator", () => {
  it.each(EXPECTED_LABELS)("names the %s severity as %s", (severity, label) => {
    render(<SeverityIndicator severity={severity} />);

    expect(screen.getByText(label)).toBeTruthy();
  });
});
