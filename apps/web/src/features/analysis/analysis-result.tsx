import {
  Button,
  FOCUS_RING,
  Score,
  SeverityIndicator,
  StatusIndicator,
  cn,
} from "@leakd/interface";
import Link from "next/link";
import type { ReactElement } from "react";

import { findingPath } from "@/shared/routes/routes";

import type { Analysis, AnalysisFinding } from "./analysis";
import {
  describeScore,
  hasSeriousFindings,
  scoreOf,
  sortBySeverity,
  summarizeFindings,
} from "./describe-analysis";
import { PassedChecks } from "./passed-checks";

interface AnalysisResultProps {
  readonly analysis: Analysis;
  readonly onCheckAgain: () => void;
}

/** A nota, os problemas do mais grave ao mais leve e o que já está certo. */
export function AnalysisResult({ analysis, onCheckAgain }: AnalysisResultProps): ReactElement {
  const findings = sortBySeverity(analysis.findings);
  const isAllClear = !hasSeriousFindings(findings);
  const firstFinding = findings[0];

  return (
    <section className="flex flex-col gap-6">
      <ScoreSummary analysis={analysis} />
      {isAllClear ? (
        <AllClearMessage appAddress={analysis.appAddress} />
      ) : (
        <p className="text-h3 font-bold">{summarizeFindings(findings.length)}</p>
      )}
      {findings.length > 0 && <FindingList analysisId={analysis.id} findings={findings} />}
      <PassedChecks checks={analysis.passedChecks} />
      <div className="flex gap-3">
        {isAllClear ? (
          <Button disabled>Pegar o selo de verificado (em breve)</Button>
        ) : (
          firstFinding && (
            <Button asChild>
              <Link href={findingPath(analysis.id, firstFinding.id)}>Começar pelo primeiro</Link>
            </Button>
          )
        )}
        <Button variant="secondary" onClick={onCheckAgain}>
          Verificar de novo
        </Button>
      </div>
    </section>
  );
}

function ScoreSummary({ analysis }: { readonly analysis: Analysis }): ReactElement {
  const score = scoreOf(analysis);
  const verdict = describeScore(score);

  return (
    <>
      <p className="text-small text-muted-foreground">
        <strong className="text-foreground">{analysis.appAddress}</strong> · verificado{" "}
        {analysis.checkedAt}
      </p>
      <h1 className="sr-only">Resultado da análise</h1>
      <div className="flex items-center gap-6">
        <Score value={score} />
        <div className="flex flex-col gap-2">
          <StatusIndicator status={verdict.status} label={verdict.label} />
          <span className="text-small text-muted-foreground">nota de 0 a 100</span>
        </div>
      </div>
    </>
  );
}

/** Sem nenhum problema grave: tranquiliza a pessoa e explica que o Leakd segue vigiando. */
function AllClearMessage({ appAddress }: { readonly appAddress: string }): ReactElement {
  return (
    <div className="flex flex-col gap-2 rounded-lg bg-status-secure-surface p-6">
      <p className="text-h3 font-bold">Nenhum problema grave em {appAddress}.</p>
      <p className="text-muted-foreground">
        A gente continua de olho. Se uma atualização abrir alguma falha, você fica sabendo na hora.
      </p>
    </div>
  );
}

interface FindingListProps {
  readonly analysisId: string;
  readonly findings: readonly AnalysisFinding[];
}

const FINDING_CLASSES = cn(
  "flex items-center gap-4 rounded-lg border border-border bg-surface p-4",
  "hover:bg-surface-raised",
  FOCUS_RING,
);

function FindingList({ analysisId, findings }: FindingListProps): ReactElement {
  return (
    <ol className="flex flex-col gap-3">
      {findings.map((finding, index) => (
        <li key={finding.id}>
          <Link className={FINDING_CLASSES} href={findingPath(analysisId, finding.id)}>
            <span className="font-mono text-small text-muted-foreground">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="flex flex-1 flex-col gap-1">
              <span className="font-semibold">{finding.title}</span>
              <SeverityIndicator severity={finding.severity} />
            </span>
            <span className="font-semibold text-primary">Resolver →</span>
          </Link>
        </li>
      ))}
    </ol>
  );
}
