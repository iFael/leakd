"use client";

import { useCallback, useState } from "react";
import type { ReactElement } from "react";

import type { Analysis } from "./analysis";
import { AnalysisResult } from "./analysis-result";
import { ScanningProgress } from "./scanning-progress";

interface AnalysisScreenProps {
  readonly analysis: Analysis;
}

/** Mostra a análise em andamento e, quando termina, o resultado. */
export function AnalysisScreen({ analysis }: AnalysisScreenProps): ReactElement {
  const [isScanning, setIsScanning] = useState(true);
  const finishScanning = useCallback(() => {
    setIsScanning(false);
  }, []);

  return (
    <div className="flex w-full max-w-[820px] flex-col">
      {isScanning ? (
        <ScanningProgress onFinish={finishScanning} />
      ) : (
        <AnalysisResult
          analysis={analysis}
          onCheckAgain={() => {
            setIsScanning(true);
          }}
        />
      )}
    </div>
  );
}
