import { STALE_ANALYSIS_MINUTES } from "@leakd/dados";
import type { AnalysisDetails, StoredFinding } from "@leakd/dados";
import { describeEvidence, listAllChecks } from "@leakd/motor";
import type { Check, Finding } from "@leakd/motor";

import { describeLastCheck } from "@/features/my-apps/last-check";

import type { Analysis, AnalysisFinding, AnalysisRecord } from "./analysis";

const CHECKS_BY_ID: ReadonlyMap<string, Check> = new Map(
  listAllChecks().map((check) => [check.id, check]),
);

const STALE_REASON = "time-limit-reached";
const STALE_AFTER_MS = STALE_ANALYSIS_MINUTES * 60_000;

interface AnalyzedApp {
  readonly id: string;
  readonly address: string;
}

/** Traduz a análise guardada para o que a tela mostra, com o guia de cada problema. */
export function toAnalysisRecord(
  details: AnalysisDetails,
  app: AnalyzedApp,
  now: Date,
): AnalysisRecord {
  const base = {
    id: details.id,
    appId: app.id,
    appAddress: new URL(app.address).host,
    checkedAt: describeLastCheck(details.finishedAt ?? details.startedAt, now),
  };
  if (details.status === "scanning") {
    // Presa há tempo demais: o servidor caiu no meio e ela não vai mais terminar.
    return isStale(details.startedAt, now)
      ? { ...base, status: "unreachable", reason: STALE_REASON }
      : { ...base, status: "scanning" };
  }
  if (details.status === "unreachable") {
    return {
      ...base,
      status: "unreachable",
      ...(details.unreachableReason && { reason: details.unreachableReason }),
    };
  }
  return { ...base, ...completedFields(details) };
}

function completedFields(
  details: AnalysisDetails,
): Omit<Analysis, "id" | "appId" | "appAddress" | "checkedAt"> {
  const titlesWith = (status: "passed" | "inconclusive"): string[] =>
    details.reports.flatMap((report) => {
      const title =
        report.status === status
          ? (CHECKS_BY_ID.get(report.checkId)?.title ?? report.checkId)
          : undefined;
      return title === undefined ? [] : [title];
    });
  return {
    status: "completed",
    ...(details.score === null ? {} : { score: details.score }),
    hasUnlistedSeriousFindings: details.findings.some(
      (finding) =>
        !CHECKS_BY_ID.has(finding.checkId) &&
        (finding.severity === "high" || finding.severity === "critical"),
    ),
    findings: withGuides(details.findings),
    passedChecks: titlesWith("passed"),
    inconclusiveChecks: [
      ...titlesWith("inconclusive"),
      ...(details.reports.length === 0 ? ["Nenhum relatório de verificação disponível"] : []),
    ],
  };
}

/**
 * Junta o guia de correção a cada problema. O id na tela é o problema mais um
 * número de ordem, para dois achados do mesmo tipo terem endereços diferentes.
 */
function withGuides(findings: readonly StoredFinding[]): AnalysisFinding[] {
  const seen = new Map<string, number>();
  return findings.flatMap((stored) => {
    const check = CHECKS_BY_ID.get(stored.checkId);
    // Problema de uma verificação que não existe mais nesta versão: fica de fora.
    if (check === undefined) return [];
    const finding = toFinding(stored);
    const count = (seen.get(stored.problemId) ?? 0) + 1;
    seen.set(stored.problemId, count);
    return [
      {
        ...finding,
        id: `${stored.problemId}-${String(count)}`,
        guide: check.describeFix(finding),
        source: check.source,
      },
    ];
  });
}

function toFinding(stored: StoredFinding): Finding {
  const { evidence, ...rest } = stored;
  return evidence === undefined ? rest : { ...rest, evidence: describeEvidence(evidence) };
}

function isStale(startedAt: Date, now: Date): boolean {
  return now.getTime() - startedAt.getTime() > STALE_AFTER_MS;
}
