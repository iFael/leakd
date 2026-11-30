"use client";

import { useState } from "react";
import type { ReactElement } from "react";

import styles from "./analysis-screen.module.css";

interface PassedChecksProps {
  readonly checks: readonly string[];
}

/** O que já está certo no app, escondido até a pessoa pedir para ver. */
export function PassedChecks({ checks }: PassedChecksProps): ReactElement {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className={styles.passedChecks}>
      <button
        type="button"
        className={styles.textButton}
        aria-expanded={isOpen}
        onClick={() => {
          setIsOpen(!isOpen);
        }}
      >
        {isOpen
          ? "Esconder o que está certo"
          : `Ver o que já está certo (${String(checks.length)})`}
      </button>
      {isOpen && (
        <ul className={styles.passedList}>
          {checks.map((check) => (
            <li key={check}>{check}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
