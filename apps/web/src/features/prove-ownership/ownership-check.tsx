"use client";

import { Button } from "@leakd/interface";
import type { OwnershipMethod } from "@leakd/motor";
import Link from "next/link";
import { useState, useTransition } from "react";
import type { ReactElement } from "react";

import { analysisPath } from "@/shared/routes/routes";

import { CONFIRMED_STATE, INITIAL_OWNERSHIP_CHECK_STATE } from "./ownership-check-state";
import type { OwnershipCheckState } from "./ownership-check-state";
import { checkOwnership } from "./prove-ownership-actions";

/** Enquanto a análise de verdade não chega às telas (Fase 4), a prova leva à análise de exemplo. */
const EXAMPLE_ANALYSIS_ID = "exemplo";

const WAITING_MESSAGE = "Procurando o código no seu app…";

interface OwnershipCheckProps {
  readonly appId: string;
  readonly isProven: boolean;
  /** O jeito escolhido. Vazio quando ele ainda não pode ser conferido. */
  readonly proofMethod: OwnershipMethod | undefined;
}

/** Confere a prova de verdade e libera a verificação. */
export function OwnershipCheck({
  appId,
  isProven,
  proofMethod,
}: OwnershipCheckProps): ReactElement {
  const [state, setState] = useState<OwnershipCheckState>(
    isProven ? CONFIRMED_STATE : INITIAL_OWNERSHIP_CHECK_STATE,
  );
  const [isChecking, startChecking] = useTransition();

  function handleCheck(): void {
    if (proofMethod === undefined) return;
    startChecking(async () => {
      setState(await checkOwnership(appId, proofMethod));
    });
  }

  return (
    <div
      className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6"
      aria-live="polite"
    >
      <span className="text-small text-muted-foreground">
        {isChecking ? WAITING_MESSAGE : state.message}
      </span>
      {state.status === "confirmed" ? (
        <Button asChild>
          <Link href={analysisPath(EXAMPLE_ANALYSIS_ID)}>Começar a verificação</Link>
        </Button>
      ) : (
        <Button disabled={isChecking || proofMethod === undefined} onClick={handleCheck}>
          {isChecking ? "Conferindo…" : "Já coloquei, conferir"}
        </Button>
      )}
    </div>
  );
}
