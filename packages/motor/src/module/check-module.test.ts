import { describe, expect, it } from "vitest";

import type { Check } from "../check/check";
import { passed } from "../check/check-outcome";
import type { DetectedTechnology } from "../technology/detect-technologies";
import type { CheckModule } from "./check-module";
import { selectChecks } from "./check-module";

function createCheck(id: string): Check {
  return {
    id,
    title: id,
    category: "database",
    source: "site",
    references: [],
    problems: [],
    run: () => Promise.resolve(passed()),
    describeFix: () => ({
      explanation: "",
      aiInstruction: "",
      manualIntroduction: "",
      manualCode: "",
      fixedConfirmation: "",
    }),
  };
}

const SUPABASE: DetectedTechnology = {
  technology: { id: "supabase", name: "Supabase", kind: "database" },
  foundIn: ["script"],
};

const MODULES: readonly CheckModule[] = [
  { id: "supabase", technologyIds: ["supabase"], checks: [createCheck("supabase-open-table")] },
  { id: "firebase", technologyIds: ["firebase"], checks: [createCheck("firebase-open-rules")] },
];

function ids(checks: readonly Check[]): readonly string[] {
  return checks.map((check) => check.id);
}

describe("selectChecks", () => {
  it("runs the general checks and only the modules of what was found", () => {
    const checks = selectChecks({
      generalChecks: [createCheck("https")],
      modules: MODULES,
      detected: [SUPABASE],
    });

    expect(ids(checks)).toEqual(["https", "supabase-open-table"]);
  });

  it("runs only the general checks when no known technology was found", () => {
    const checks = selectChecks({
      generalChecks: [createCheck("https")],
      modules: MODULES,
      detected: [],
    });

    expect(ids(checks)).toEqual(["https"]);
  });

  it("never runs the same check twice", () => {
    const shared = createCheck("open-storage");
    const checks = selectChecks({
      generalChecks: [],
      modules: [
        { id: "a", technologyIds: ["supabase"], checks: [shared] },
        { id: "b", technologyIds: ["supabase"], checks: [shared] },
      ],
      detected: [SUPABASE],
    });

    expect(ids(checks)).toEqual(["open-storage"]);
  });
});
