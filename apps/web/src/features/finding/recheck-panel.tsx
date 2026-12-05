"use client";

import { Button } from "@leakd/interface";
import Link from "next/link";
import type { ReactElement } from "react";

import type { AnalysisFinding } from "@/features/analysis/analysis";
import { useStartAnalysis } from "@/features/run-analysis/use-start-analysis";
import { useDemoDelay } from "@/shared/demo-delay/use-demo-delay";
import { analysisPath, findingPath } from "@/shared/routes/routes";

/** Tempo do novo teste na demonstração. Na Etapa 4 o resultado vem do motor de verdade. */
export const RECHECK_DURATION_IN_MS = 1600;

interface RecheckPanelProps {
  readonly analysisId: string;
  readonly appId?: string | undefined;
  readonly fixedConfirmation: string;
  readonly nextFinding?: AnalysisFinding | undefined;
}

/** Depois de arrumar, a pessoa pede um novo teste e segue para o próximo problema. */
export function RecheckPanel(props: RecheckPanelProps): ReactElement {
  return props.appId === undefined ? (
    <ExampleRecheckPanel {...props} />
  ) : (
    <LiveRecheckPanel appId={props.appId} />
  );
}

function LiveRecheckPanel({ appId }: { readonly appId: string }): ReactElement {
  const { start, isStarting, errorMessage } = useStartAnalysis(appId);
  return (
    <div
      className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6"
      aria-live="polite"
    >
      <span className="text-small text-muted-foreground">
        Uma nova análise verifica o app inteiro. Confira o resultado antes de considerar o problema
        resolvido.
      </span>
      <Button disabled={isStarting} onClick={start}>
        {isStarting ? "Começando…" : "Já arrumei, testar de novo"}
      </Button>
      {errorMessage !== undefined && (
        <p role="alert" className="text-small text-status-danger">
          {errorMessage}
        </p>
      )}
    </div>
  );
}

function ExampleRecheckPanel(props: RecheckPanelProps): ReactElement {
  const recheck = useDemoDelay(RECHECK_DURATION_IN_MS);
  const isChecking = recheck.state === "waiting";

  return (
    <div
      className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6"
      aria-live="polite"
    >
      {recheck.state === "done" ? (
        <FixedMessage {...props} />
      ) : (
        <>
          <span className="text-small text-muted-foreground">
            Demonstração: nenhum app será verificado.
          </span>
          <Button disabled={isChecking} onClick={recheck.start}>
            {isChecking ? "Testando…" : "Simular novo teste"}
          </Button>
        </>
      )}
    </div>
  );
}

function FixedMessage({
  analysisId,
  fixedConfirmation,
  nextFinding,
}: RecheckPanelProps): ReactElement {
  const nextHref = nextFinding ? findingPath(analysisId, nextFinding.id) : analysisPath(analysisId);
  return (
    <>
      <p>
        <strong className="text-status-secure">Resultado simulado.</strong> {fixedConfirmation}
      </p>
      <Button asChild variant="link" className="self-start">
        <Link href={nextHref}>{nextFinding ? "Próximo problema →" : "Voltar ao resultado →"}</Link>
      </Button>
    </>
  );
}
