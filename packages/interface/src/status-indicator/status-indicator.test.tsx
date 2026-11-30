import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { StatusIndicator } from "./status-indicator";
import type { Status } from "./status-indicator";

afterEach(cleanup);

const EXPECTED_LABELS: readonly (readonly [Status, string])[] = [
  ["secure", "Protegido"],
  ["warning", "Atenção"],
  ["danger", "Vazando"],
  ["scanning", "Em análise"],
  ["idle", "Não monitorado"],
];

describe("StatusIndicator", () => {
  it.each(EXPECTED_LABELS)("names the %s status as %s", (status, label) => {
    render(<StatusIndicator status={status} />);

    expect(screen.getByText(label)).toBeTruthy();
  });

  it("accepts a custom label", () => {
    render(<StatusIndicator status="danger" label="Precisa de atenção" />);

    expect(screen.getByText("Precisa de atenção")).toBeTruthy();
  });
});
