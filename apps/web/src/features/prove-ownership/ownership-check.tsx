"use client";

import { Button } from "@leakd/interface";
import Link from "next/link";
import type { ReactElement } from "react";

import { useDemoDelay } from "@/shared/demo-delay/use-demo-delay";
import { analysisPath } from "@/shared/routes/routes";

import styles from "./prove-ownership-screen.module.css";

/** Tempo da conferência na demonstração. Na Etapa 5 a conferência é de verdade. */
export const OWNERSHIP_CHECK_DURATION_IN_MS = 1500;

/** Enquanto o motor não roda de verdade (Etapa 4), a verificação leva à análise de exemplo. */
const EXAMPLE_ANALYSIS_ID = "exemplo";

const STATUS_TEXTS = {
  idle: "Depois de colocar, clique para a gente conferir.",
  waiting: "Procurando o código no seu app…",
  done: "Pronto, confirmamos que o app é seu.",
} as const;

/** Confere a prova e libera a verificação. */
export function OwnershipCheck(): ReactElement {
  const check = useDemoDelay(OWNERSHIP_CHECK_DURATION_IN_MS);

  return (
    <div className={styles.check} aria-live="polite">
      <span className={styles.muted}>{STATUS_TEXTS[check.state]}</span>
      {check.state === "done" ? (
        <Link className={styles.primaryLink} href={analysisPath(EXAMPLE_ANALYSIS_ID)}>
          Começar a verificação
        </Link>
      ) : (
        <Button disabled={check.state === "waiting"} onClick={check.start}>
          {check.state === "waiting" ? "Conferindo…" : "Já coloquei, conferir"}
        </Button>
      )}
    </div>
  );
}
