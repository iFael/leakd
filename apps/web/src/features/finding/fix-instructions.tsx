"use client";

import { useState } from "react";
import type { ReactElement } from "react";

import type { FixGuide } from "@/features/analysis/analysis";
import { CopyButton } from "@/shared/copy-button/copy-button";

import styles from "./finding-screen.module.css";

interface FixInstructionsProps {
  readonly guide: FixGuide;
}

/** A instrução pronta para a IA e, se a pessoa quiser, o passo a passo manual. */
export function FixInstructions({ guide }: FixInstructionsProps): ReactElement {
  const [isManualOpen, setIsManualOpen] = useState(false);

  return (
    <section className={styles.fix} aria-labelledby="como-resolver">
      <h2 id="como-resolver" className={styles.sectionTitle}>
        Como resolver
      </h2>
      <p className={styles.muted}>
        Fez o app com IA? Copie a instrução abaixo e cole no seu assistente.
      </p>
      <div className={styles.instruction}>
        <p className={styles.instructionText}>{guide.aiInstruction}</p>
        <CopyButton text={guide.aiInstruction} description="a instrução para a IA" />
      </div>
      <button
        type="button"
        className={styles.textButton}
        aria-expanded={isManualOpen}
        onClick={() => {
          setIsManualOpen(!isManualOpen);
        }}
      >
        {isManualOpen
          ? "Esconder o passo a passo"
          : "Prefere fazer você mesmo? Ver o passo a passo"}
      </button>
      {isManualOpen && (
        <div className={styles.manual}>
          <p className={styles.muted}>{guide.manualIntroduction}</p>
          <pre className={styles.code}>
            <code>{guide.manualCode}</code>
          </pre>
        </div>
      )}
    </section>
  );
}
