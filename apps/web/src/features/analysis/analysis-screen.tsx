"use client";

import { useCallback, useState } from "react";
import type { ReactElement } from "react";

import type { Analysis } from "./analysis";
import { AnalysisResult } from "./analysis-result";
import styles from "./analysis-screen.module.css";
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
    <div className={styles.screen}>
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
