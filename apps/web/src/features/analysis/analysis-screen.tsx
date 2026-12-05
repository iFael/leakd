"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import type { ReactElement } from "react";

import { useStartAnalysis } from "@/features/run-analysis/use-start-analysis";

import type { AnalysisRecord } from "./analysis";
import { AnalysisResult } from "./analysis-result";
import { ScanningProgress } from "./scanning-progress";
import { UnreachableResult } from "./unreachable-result";

/** De quanto em quanto tempo a tela pergunta ao servidor se a análise terminou. */
export const REFRESH_INTERVAL_IN_MS = 4_000;

interface AnalysisScreenProps {
  readonly analysis: AnalysisRecord;
}

/** Mostra a análise em andamento e, quando termina, o resultado. */
export function AnalysisScreen({ analysis }: AnalysisScreenProps): ReactElement {
  return analysis.appId === undefined ? (
    <ExampleAnalysis analysis={analysis} />
  ) : (
    <LiveAnalysis analysis={analysis} appId={analysis.appId} />
  );
}

/** A análise de verdade: o progresso vem do servidor e "Verificar de novo" começa outra. */
function LiveAnalysis({
  analysis,
  appId,
}: AnalysisScreenProps & { readonly appId: string }): ReactElement {
  const router = useRouter();
  const { start, isStarting, errorMessage } = useStartAnalysis(appId);
  const isScanning = analysis.status === "scanning";

  useEffect(() => {
    if (!isScanning) return;
    const timer = setInterval(() => {
      router.refresh();
    }, REFRESH_INTERVAL_IN_MS);
    return () => {
      clearInterval(timer);
    };
  }, [isScanning, router]);

  return (
    <div className="flex w-full max-w-[820px] flex-col gap-4">
      {analysis.status === "scanning" && <LiveScanningProgress />}
      {analysis.status === "completed" && (
        <AnalysisResult analysis={analysis} onCheckAgain={start} isCheckingAgain={isStarting} />
      )}
      {analysis.status === "unreachable" && (
        <UnreachableResult analysis={analysis} onCheckAgain={start} isCheckingAgain={isStarting} />
      )}
      {errorMessage !== undefined && (
        <p className="text-small text-status-danger" role="alert">
          {errorMessage}
        </p>
      )}
    </div>
  );
}

/** O servidor informa o término, mas ainda não fornece o progresso por etapa. */
function LiveScanningProgress(): ReactElement {
  return (
    <section className="flex flex-col gap-6" aria-live="polite">
      <h1 className="text-h1 font-extrabold tracking-[-0.02em]">Verificando seu app…</h1>
      <p className="text-body-lg text-muted-foreground" role="status">
        A análise está em andamento. O resultado aparece quando o servidor terminar. Nada é alterado
        no seu app durante o teste.
      </p>
    </section>
  );
}

/** As análises de exemplo: o progresso é só uma demonstração. */
function ExampleAnalysis({ analysis }: AnalysisScreenProps): ReactElement {
  const [isScanning, setIsScanning] = useState(true);
  const finishScanning = useCallback(() => {
    setIsScanning(false);
  }, []);
  const checkAgain = (): void => {
    setIsScanning(true);
  };

  return (
    <div className="flex w-full max-w-[820px] flex-col gap-4">
      <p className="text-small text-muted-foreground">
        Demonstração com dados fictícios. Nenhum app está sendo verificado.
      </p>
      {isScanning && <ScanningProgress onFinish={finishScanning} />}
      {!isScanning && analysis.status === "completed" && (
        <AnalysisResult analysis={analysis} onCheckAgain={checkAgain} />
      )}
      {!isScanning && analysis.status === "unreachable" && (
        <UnreachableResult analysis={analysis} onCheckAgain={checkAgain} />
      )}
    </div>
  );
}
