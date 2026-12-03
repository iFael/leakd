"use client";

import { useState, useTransition } from "react";

import { startAnalysis } from "./run-analysis-actions";

export interface StartAnalysisControl {
  readonly start: () => void;
  readonly isStarting: boolean;
  /** Por que não começou. Vazio enquanto está tudo certo. */
  readonly errorMessage: string | undefined;
}

/** Começa a análise de um app. Deu certo: o servidor leva a pessoa para a tela do progresso. */
export function useStartAnalysis(appId: string): StartAnalysisControl {
  const [isStarting, startTransition] = useTransition();
  const [errorMessage, setErrorMessage] = useState<string>();

  function start(): void {
    setErrorMessage(undefined);
    startTransition(async () => {
      const state = await startAnalysis(appId);
      setErrorMessage(state.errorMessage);
    });
  }

  return { start, isStarting, errorMessage };
}
