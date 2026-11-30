"use client";

import { Button } from "@leakd/interface";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { ReactElement } from "react";

import type { AnalysisFinding } from "@/features/analysis/analysis";
import { analysisPath, findingPath } from "@/shared/routes/routes";

import styles from "./finding-screen.module.css";

/** Tempo do novo teste na demonstração. Na Etapa 4 o resultado vem do motor de verdade. */
export const RECHECK_DURATION_IN_MS = 1600;

type RecheckState = "waiting" | "checking" | "fixed";

interface RecheckPanelProps {
  readonly analysisId: string;
  readonly fixedConfirmation: string;
  readonly nextFinding?: AnalysisFinding | undefined;
}

/** Depois de arrumar, a pessoa pede um novo teste e segue para o próximo problema. */
export function RecheckPanel(props: RecheckPanelProps): ReactElement {
  const [state, setState] = useState<RecheckState>("waiting");

  useEffect(() => {
    if (state !== "checking") {
      return;
    }
    const timer = setTimeout(() => {
      setState("fixed");
    }, RECHECK_DURATION_IN_MS);
    return () => {
      clearTimeout(timer);
    };
  }, [state]);

  return (
    <div className={styles.recheck} aria-live="polite">
      {state === "fixed" ? (
        <FixedMessage {...props} />
      ) : (
        <>
          <span className={styles.muted}>Depois de arrumar, a gente testa de novo.</span>
          <Button
            disabled={state === "checking"}
            onClick={() => {
              setState("checking");
            }}
          >
            {state === "checking" ? "Testando…" : "Já arrumei, testar de novo"}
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
      <p className={styles.fixed}>
        <strong>Resolvido.</strong> {fixedConfirmation}
      </p>
      <Link className={styles.nextLink} href={nextHref}>
        {nextFinding ? "Próximo problema →" : "Voltar ao resultado →"}
      </Link>
    </>
  );
}
