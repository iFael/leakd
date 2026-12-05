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
  describeAnalysis,
  scoreOf,
  sortBySeverity,
  summarizeFindings,
  summarizeSeverities,
} from "./describe-analysis";
import { PassedChecks } from "./passed-checks";

interface AnalysisResultProps {
  readonly analysis: Analysis;
  readonly onCheckAgain: () => void;
  readonly isCheckingAgain?: boolean;
}

/** A nota, os problemas do mais grave ao mais leve e o que já está certo. */
export function AnalysisResult({
  analysis,
  onCheckAgain,
  isCheckingAgain = false,
}: AnalysisResultProps): ReactElement {
  const findings = sortBySeverity(analysis.findings);

  return (
    <section className="flex flex-col gap-6">
      <ScoreSummary analysis={analysis} />
      <ResultMessage analysis={analysis} />
      {findings.length > 0 && (
        <p className="text-small text-muted-foreground">{summarizeSeverities(findings)}</p>
      )}
      <ResultActions
        analysis={analysis}
        onCheckAgain={onCheckAgain}
        isCheckingAgain={isCheckingAgain}
      />
      {findings.length > 0 && <FindingList analysisId={analysis.id} findings={findings} />}
      <PassedChecks checks={analysis.passedChecks} />
      <InconclusiveChecks checks={analysis.inconclusiveChecks ?? []} />
    </section>
  );
}

function ResultMessage({ analysis }: { readonly analysis: Analysis }): ReactElement {
  if (analysis.hasUnlistedSeriousFindings === true) {
    return (
      <p className="text-h3 font-bold">
        Há problemas graves de verificações antigas sem instruções de correção disponíveis.
        Verifique de novo.
      </p>
    );
  }
  return describeAnalysis(analysis).status === "secure" ? (
    <AllClearMessage appAddress={analysis.appAddress} />
  ) : (
    <p className="text-h3 font-bold">{summarizeFindings(analysis.findings.length)}</p>
  );
}

function ResultActions({
  analysis,
  onCheckAgain,
  isCheckingAgain = false,
}: AnalysisResultProps): ReactElement {
  const firstFinding = sortBySeverity(analysis.findings)[0];
  return (
    <div className="flex flex-wrap gap-3">
      {firstFinding && (
        <Button asChild>
          <Link href={findingPath(analysis.id, firstFinding.id)}>Começar pelo primeiro</Link>
        </Button>
      )}
      <Button variant="secondary" disabled={isCheckingAgain} onClick={onCheckAgain}>
        {isCheckingAgain ? "Começando…" : "Verificar de novo"}
      </Button>
    </div>
  );
}

/** O que não deu para conferir desta vez. Fica à parte e nunca conta como aprovado. */
function InconclusiveChecks({
  checks,
}: {
  readonly checks: readonly string[];
}): ReactElement | null {
  if (checks.length === 0) return null;
  return (
    <div className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-4">
      <p className="font-semibold">Não deu para conferir desta vez:</p>
      <ul className="list-disc pl-6 text-muted-foreground">
        {checks.map((check) => (
          <li key={check}>{check}</li>
        ))}
      </ul>
      <p className="text-small text-muted-foreground">
        Isso não conta como aprovado. Verifique de novo mais tarde.
      </p>
    </div>
  );
}

function ScoreSummary({ analysis }: { readonly analysis: Analysis }): ReactElement {
  const score = scoreOf(analysis);
  const verdict = describeAnalysis(analysis);

  return (
    <>
      <p className="text-small text-muted-foreground">
        <strong className="wrap-anywhere text-foreground">{analysis.appAddress}</strong> ·
        verificado {analysis.checkedAt}
      </p>
      <h1 className="sr-only">Resultado da análise</h1>
      <div className="flex flex-wrap items-center gap-4 sm:gap-6">
        <Score value={score} status={verdict.status} />
        <div className="flex flex-col gap-2">
          <StatusIndicator status={verdict.status} label={verdict.label} />
          <span className="text-small text-muted-foreground">nota de 0 a 100</span>
        </div>
      </div>
    </>
  );
}

/** Bem protegido e sem problema grave: tranquiliza a pessoa e conta como seguir vigiando. */
function AllClearMessage({ appAddress }: { readonly appAddress: string }): ReactElement {
  return (
    <div className="flex flex-col gap-2 rounded-lg bg-status-secure-surface p-6">
      <p className="text-h3 font-bold wrap-anywhere">Nenhum problema grave em {appAddress}.</p>
      <p className="text-muted-foreground">
        Ligue a vigilância semanal em Meus apps e a gente avisa por e-mail se aparecer alguma falha
        nova.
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
            <span className="flex min-w-0 flex-1 flex-col gap-1 wrap-anywhere">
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
