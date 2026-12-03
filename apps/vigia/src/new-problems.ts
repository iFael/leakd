import type { NewProblem } from "./email/messages";

const SEVERITIES: readonly NewProblem["severity"][] = ["critical", "high", "medium", "low"];

interface ComparableFinding extends NewProblem {
  readonly key: string;
}

/** Lê um problema guardado. O que vier fora do formato é deixado de fora. */
function toComparable(item: unknown): ComparableFinding[] {
  if (typeof item !== "object" || item === null) return [];
  const finding = item as Readonly<Record<string, unknown>>;
  const { checkId, problemId, title, location } = finding;
  const severity = SEVERITIES.find((known) => known === finding.severity);
  if (typeof checkId !== "string" || typeof problemId !== "string") return [];
  if (typeof title !== "string" || severity === undefined) return [];
  const place = typeof location === "string" ? location : "";
  return [{ key: `${checkId}|${problemId}|${place}`, title, severity }];
}

/**
 * Os problemas desta análise que não estavam na anterior, do mais grave para o
 * mais leve. Sem análise anterior, não há o que comparar: nada é "novo".
 */
export function findNewProblems(
  previous: readonly unknown[] | null,
  current: readonly unknown[],
): NewProblem[] {
  if (previous === null) return [];
  const known = new Set(previous.flatMap(toComparable).map((finding) => finding.key));
  return current
    .flatMap(toComparable)
    .filter((finding) => !known.has(finding.key))
    .sort((a, b) => SEVERITIES.indexOf(a.severity) - SEVERITIES.indexOf(b.severity))
    .map(({ title, severity }) => ({ title, severity }));
}
