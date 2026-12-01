"use client";

import { useCallback, useState } from "react";
import type { ReactElement } from "react";

import type { AnalysisRecord } from "./analysis";
import { AnalysisResult } from "./analysis-result";
import { ScanningProgress } from "./scanning-progress";
import { UnreachableResult } from "./unreachable-result";

interface AnalysisScreenProps {
  readonly analysis: AnalysisRecord;
}

/** Mostra a análise em andamento e, quando termina, o resultado. */
export function AnalysisScreen({ analysis }: AnalysisScreenProps): ReactElement {
  const [isScanning, setIsScanning] = useState(true);
  const finishScanning = useCallback(() => {
    setIsScanning(false);
  }, []);
  const checkAgain = (): void => {
    setIsScanning(true);
  };

  return (
    <div className="flex w-full max-w-[820px] flex-col">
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
