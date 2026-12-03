import type { Result, Severity } from "@leakd/motor";

import type { AnalysisDetails, StoredCheckReport, StoredFinding } from "../contract/records";
import type { AnalysisRow } from "./rows";
import { toStoredAnalysis } from "./to-records";

/** Todas as gravidades que o motor conhece. O tipo obriga a lista a ficar completa. */
const KNOWN_SEVERITIES: Readonly<Record<Severity, true>> = {
  critical: true,
  high: true,
  medium: true,
  low: true,
};

const REPORT_STATUSES: readonly StoredCheckReport["status"][] = [
  "passed",
  "failed",
  "not-applicable",
  "inconclusive",
];

/** Traduz a análise completa. Item estranho na lista é deixado de fora, nunca mostrado pela metade. */
export function toAnalysisDetails(row: AnalysisRow): Result<AnalysisDetails> {
  const analysis = toStoredAnalysis(row);
  if (!analysis.isSuccess) return analysis;
  return {
    isSuccess: true,
    value: {
      ...analysis.value,
      findings: listOf(row.findings).flatMap(toFinding),
      reports: listOf(row.reports).flatMap(toReport),
      unreachableReason: row.unreachable_reason,
    },
  };
}

type JsonObject = Readonly<Record<string, unknown>>;

function listOf(value: unknown): readonly JsonObject[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is JsonObject => typeof item === "object" && item !== null);
}

function text(item: JsonObject, key: string): string | undefined {
  const value = item[key];
  return typeof value === "string" ? value : undefined;
}

function toFinding(item: JsonObject): StoredFinding[] {
  const [checkId, problemId, title] = [
    text(item, "checkId"),
    text(item, "problemId"),
    text(item, "title"),
  ];
  const severity = text(item, "severity");
  if (
    checkId === undefined ||
    problemId === undefined ||
    title === undefined ||
    !isSeverity(severity)
  ) {
    return [];
  }
  const [location, evidence] = [text(item, "location"), text(item, "evidence")];
  return [
    {
      checkId,
      problemId,
      severity,
      title,
      ...(location === undefined ? {} : { location }),
      ...(evidence === undefined ? {} : { evidence }),
    },
  ];
}

function toReport(item: JsonObject): StoredCheckReport[] {
  const checkId = text(item, "checkId");
  const status = REPORT_STATUSES.find((known) => known === item.status);
  if (checkId === undefined || status === undefined) return [];
  const reason = text(item, "reason");
  return [{ checkId, status, ...(reason === undefined ? {} : { reason }) }];
}

function isSeverity(value: string | undefined): value is Severity {
  return value !== undefined && Object.hasOwn(KNOWN_SEVERITIES, value);
}
