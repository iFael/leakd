import { describe, expect, it } from "vitest";

import type { Check } from "../check/check";
import { CHECK_CATEGORIES, REFERENCE_SOURCES } from "../check/check";
import type { CheckProblem } from "../finding/finding";
import { createFinding } from "../finding/finding";
import type { FixGuide } from "../guide/fix-guide";
import { AI_INSTRUCTION_ENDING } from "../guide/fix-guide";
import { TECHNOLOGY_CATALOG } from "../technology/catalog/technology-catalog";
import { CHECK_MODULES, GENERAL_CHECKS, listAllChecks } from "./check-catalog";

const ALL_CHECKS = listAllChecks();
const KNOWN_TECHNOLOGIES = new Set(TECHNOLOGY_CATALOG.map((entry) => entry.technology.id));
const STABLE_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const FORBIDDEN_PROMISES = /100\s?%\s*segur|totalmente segur|seguran[çc]a total/i;

const EVERY_PROBLEM: readonly (readonly [string, Check, CheckProblem])[] = ALL_CHECKS.flatMap(
  (check) =>
    check.problems.map((problem) => [`${check.id} / ${problem.id}`, check, problem] as const),
);

describe("check catalog", () => {
  it("has unique, stable ids for checks and for the problems of each check", () => {
    const checkIds = ALL_CHECKS.map((check) => check.id);
    expect(new Set(checkIds).size).toBe(GENERAL_CHECKS.length + countModuleChecks());
    for (const check of ALL_CHECKS) {
      expect(check.id).toMatch(STABLE_ID);
      const problemIds = check.problems.map((problem) => problem.id);
      expect(problemIds.length).toBeGreaterThan(0);
      expect(new Set(problemIds).size).toBe(problemIds.length);
      for (const id of problemIds) expect(id).toMatch(STABLE_ID);
    }
  });

  it("bases every check on a real rule and a known category", () => {
    for (const check of ALL_CHECKS) {
      expect(CHECK_CATEGORIES).toContain(check.category);
      expect(check.references.length).toBeGreaterThan(0);
      for (const reference of check.references) {
        expect(REFERENCE_SOURCES).toContain(reference.source);
        expect(reference.code.trim()).not.toBe("");
      }
    }
  });

  it("ties every module to technologies the detection knows", () => {
    for (const module of CHECK_MODULES) {
      expect(module.technologyIds.length).toBeGreaterThan(0);
      for (const id of module.technologyIds) expect(KNOWN_TECHNOLOGIES).toContain(id);
    }
  });
});

describe.each(EVERY_PROBLEM)("guide for %s", (_name, check, problem) => {
  const guide = check.describeFix(
    createFinding(check.id, problem, { location: "https://app.example/exemplo" }),
  );

  it("fills every part of the guide in plain words", () => {
    for (const text of guideTexts(guide)) {
      expect(text.trim().length).toBeGreaterThan(10);
    }
    expect(guide.aiInstruction.endsWith(AI_INSTRUCTION_ENDING)).toBe(true);
  });

  it("never promises total security", () => {
    for (const text of [problem.title, ...guideTexts(guide)]) {
      expect(text).not.toMatch(FORBIDDEN_PROMISES);
    }
  });
});

function countModuleChecks(): number {
  const ids = new Set(CHECK_MODULES.flatMap((module) => module.checks.map((check) => check.id)));
  for (const check of GENERAL_CHECKS) ids.delete(check.id);
  return ids.size;
}

function guideTexts(guide: FixGuide): readonly string[] {
  return [
    guide.explanation,
    guide.aiInstruction,
    guide.manualIntroduction,
    guide.manualCode,
    guide.fixedConfirmation,
  ];
}
