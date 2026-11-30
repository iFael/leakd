import { Score, SeverityIndicator, StatusIndicator } from "@leakd/interface";
import Link from "next/link";
import type { ReactElement } from "react";

import { findingPath } from "@/shared/routes/routes";

import type { Analysis, AnalysisFinding } from "./analysis";
import styles from "./analysis-screen.module.css";
import { describeScore, scoreOf, sortBySeverity, summarizeFindings } from "./describe-analysis";
import { PassedChecks } from "./passed-checks";

interface AnalysisResultProps {
  readonly analysis: Analysis;
  readonly onCheckAgain: () => void;
}

/** A nota, os problemas do mais grave ao mais leve e o que já está certo. */
export function AnalysisResult({ analysis, onCheckAgain }: AnalysisResultProps): ReactElement {
  const score = scoreOf(analysis);
  const verdict = describeScore(score);
  const findings = sortBySeverity(analysis.findings);
  const firstFinding = findings[0];

  return (
    <section className={styles.result}>
      <p className={styles.meta}>
        <strong>{analysis.appAddress}</strong> · verificado {analysis.checkedAt}
      </p>
      <h1 className={styles.visuallyHidden}>Resultado da análise</h1>
      <div className={styles.scoreRow}>
        <Score value={score} />
        <div className={styles.verdict}>
          <StatusIndicator status={verdict.status} label={verdict.label} />
          <span className={styles.muted}>nota de 0 a 100</span>
        </div>
      </div>
      <p className={styles.summary}>{summarizeFindings(findings.length)}</p>
      <FindingList analysisId={analysis.id} findings={findings} />
      <PassedChecks checks={analysis.passedChecks} />
      <div className={styles.actions}>
        {firstFinding && (
          <Link className={styles.primaryAction} href={findingPath(analysis.id, firstFinding.id)}>
            Começar pelo primeiro
          </Link>
        )}
        <button type="button" className={styles.secondaryAction} onClick={onCheckAgain}>
          Verificar de novo
        </button>
      </div>
    </section>
  );
}

interface FindingListProps {
  readonly analysisId: string;
  readonly findings: readonly AnalysisFinding[];
}

function FindingList({ analysisId, findings }: FindingListProps): ReactElement {
  return (
    <ol className={styles.findings}>
      {findings.map((finding, index) => (
        <li key={finding.id}>
          <Link className={styles.finding} href={findingPath(analysisId, finding.id)}>
            <span className={styles.findingNumber}>{String(index + 1).padStart(2, "0")}</span>
            <span className={styles.findingText}>
              <span className={styles.findingTitle}>{finding.title}</span>
              <SeverityIndicator severity={finding.severity} />
            </span>
            <span className={styles.findingAction}>Resolver →</span>
          </Link>
        </li>
      ))}
    </ol>
  );
}
