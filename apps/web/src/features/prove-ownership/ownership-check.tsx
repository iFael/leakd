"use client";

import { Button } from "@leakd/interface";
import type { SiteOwnershipMethod } from "@leakd/motor";
import { useState, useTransition } from "react";
import type { ReactElement } from "react";

import { useStartAnalysis } from "@/features/run-analysis/use-start-analysis";

import { CONFIRMED_STATE, INITIAL_OWNERSHIP_CHECK_STATE } from "./ownership-check-state";
import type { OwnershipCheckState } from "./ownership-check-state";
import { checkOwnership } from "./prove-ownership-actions";

const WAITING_MESSAGE = "Procurando o código no seu app…";

interface OwnershipCheckProps {
  readonly appId: string;
  readonly isProven: boolean;
  /** O jeito escolhido. Vazio quando ele ainda não pode ser conferido. */
  readonly proofMethod: SiteOwnershipMethod | undefined;
}

/** Confere a prova de verdade e libera a verificação. */
export function OwnershipCheck({
  appId,
  isProven,
  proofMethod,
}: OwnershipCheckProps): ReactElement | null {
  const [state, setState] = useState<OwnershipCheckState>(
    isProven ? CONFIRMED_STATE : INITIAL_OWNERSHIP_CHECK_STATE,
  );
  const [isChecking, startChecking] = useTransition();
  const analysis = useStartAnalysis(appId);

  function handleCheck(): void {
    if (proofMethod === undefined) return;
    startChecking(async () => {
      setState(await checkOwnership(appId, proofMethod));
    });
  }

  // Um jeito que a pessoa não confere aqui (como a hospedagem) não mostra o botão de conferir.
  if (proofMethod === undefined && state.status !== "confirmed") return null;

  return (
    <div
      className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6"
      aria-live="polite"
    >
      <span className="text-small text-muted-foreground" role={analysis.errorMessage && "alert"}>
        {isChecking ? WAITING_MESSAGE : (analysis.errorMessage ?? state.message)}
      </span>
      {state.status === "confirmed" ? (
        <Button disabled={analysis.isStarting} onClick={analysis.start}>
          {analysis.isStarting ? "Começando…" : "Começar a verificação"}
        </Button>
      ) : (
        <Button disabled={isChecking} onClick={handleCheck}>
          {isChecking ? "Conferindo…" : "Já coloquei, conferir"}
        </Button>
      )}
    </div>
  );
}
