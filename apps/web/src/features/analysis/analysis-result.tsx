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
  readonly isCheckingAgain?: boolean;
}

/** A nota, os problemas do mais grave ao mais leve e o que já está certo. */
export function AnalysisResult({
  analysis,
  onCheckAgain,
  isCheckingAgain = false,
}: AnalysisResultProps): ReactElement {
  const findings = sortBySeverity(analysis.findings);
  // "Tudo certo" só quando não há problema grave E a nota é de app bem protegido.
  // Muitos problemas médios derrubam a nota, e a tela não pode dizer o contrário.
  const isAllClear =
    !hasSeriousFindings(findings) && describeScore(scoreOf(analysis)).status === "secure";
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
      <InconclusiveChecks checks={analysis.inconclusiveChecks ?? []} />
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
        <Button variant="secondary" disabled={isCheckingAgain} onClick={onCheckAgain}>
          {isCheckingAgain ? "Começando…" : "Verificar de novo"}
        </Button>
      </div>
    </section>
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

/** Bem protegido e sem problema grave: tranquiliza a pessoa e conta como seguir vigiando. */
function AllClearMessage({ appAddress }: { readonly appAddress: string }): ReactElement {
  return (
    <div className="flex flex-col gap-2 rounded-lg bg-status-secure-surface p-6">
      <p className="text-h3 font-bold">Nenhum problema grave em {appAddress}.</p>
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
