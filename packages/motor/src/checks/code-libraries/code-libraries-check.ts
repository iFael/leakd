import type { PackageAdvisory } from "../../advisory/advisory-client";
import type { Check, CheckContext } from "../../check/check";
import type { CheckOutcome } from "../../check/check-outcome";
import { failedWith, inconclusive, notApplicable } from "../../check/check-outcome";
import type { Finding } from "../../finding/finding";
import { createFinding, SEVERITIES } from "../../finding/finding";
import { describeEvidence } from "../../finding/safe-evidence";
import { describeCodeLibrariesFix } from "./code-libraries-guides";
import {
  CODE_LIBRARIES_CHECK_ID as CHECK_ID,
  CODE_LIBRARIES_PROBLEMS as PROBLEMS,
} from "./code-libraries-problems";
import type { CodeDependency } from "./read-dependencies";
import { readDependencies } from "./read-dependencies";

/** Um projeto com muitas bibliotecas antigas mostra as piores primeiro. */
const MAXIMUM_FINDINGS = 30;
/** Quantos códigos de falha aparecem junto do nome, para o texto não ficar enorme. */
const SHOWN_ADVISORIES = 3;

/** Todas as bibliotecas do arquivo de dependências, comparadas com a base pública de falhas. */
export const codeLibrariesCheck: Check = {
  id: CHECK_ID,
  title: "Bibliotecas do código sem falha conhecida",
  category: "dependencies",
  source: "code",
  references: [{ source: "owasp-top-10", code: "A06:2021" }],
  problems: Object.values(PROBLEMS),
  run: checkCodeLibraries,
  describeFix: describeCodeLibrariesFix,
};

async function checkCodeLibraries(context: CheckContext): Promise<CheckOutcome> {
  const code = context.inside.code;
  if (code === undefined) return notApplicable("platform-not-connected");
  const { dependencies, hasDependencyFile } = readDependencies(code.files);
  if (!hasDependencyFile) return notApplicable("feature-not-found");
  if (dependencies.length === 0) return failedWith([]);
  const advisories = await context.advisories.findAdvisories(
    dependencies.map((dependency) => dependency.package),
    context.signal,
  );
  if (!advisories.isSuccess) {
    return inconclusive(context.signal.aborted ? "time-limit-reached" : "unexpected-response");
  }
  return failedWith(toFindings(advisories.value, dependencies));
}

function toFindings(
  advisories: readonly PackageAdvisory[],
  dependencies: readonly CodeDependency[],
): Finding[] {
  const fileOf = new Map(dependencies.map((item) => [keyOf(item.package), item.file]));
  return [...advisories]
    .sort((a, b) => SEVERITIES.indexOf(a.severity) - SEVERITIES.indexOf(b.severity))
    .slice(0, MAXIMUM_FINDINGS)
    .map((advisory) => {
      const { name, version } = advisory.package;
      const codes = advisory.advisoryIds.slice(0, SHOWN_ADVISORIES).join(", ");
      return createFinding(CHECK_ID, PROBLEMS[advisory.severity], {
        location: fileOf.get(keyOf(advisory.package)) ?? "arquivo de dependências",
        evidence: describeEvidence(`${name} ${version} (${codes})`),
      });
    });
}

function keyOf(item: {
  readonly ecosystem: string;
  readonly name: string;
  readonly version: string;
}): string {
  return `${item.ecosystem}:${item.name}@${item.version}`;
}
