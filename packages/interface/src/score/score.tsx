import type { ReactElement } from "react";

import styles from "./score.module.css";

export type ScoreSize = "large" | "medium";

export interface ScoreProps {
  /** Nota de 0 a 100. `null` quando o app ainda não foi verificado. */
  readonly value: number | null;
  readonly size?: ScoreSize;
}

const MINIMUM_SCORE = 0;
const MAXIMUM_SCORE = 100;

function normalizeScore(value: number): number {
  return Math.min(MAXIMUM_SCORE, Math.max(MINIMUM_SCORE, Math.round(value)));
}

/** A nota de 0 a 100 em destaque, com um nome claro para leitores de tela. */
export function Score({ value, size = "large" }: ScoreProps): ReactElement {
  const hasValue = value !== null;
  const shownValue = hasValue ? String(normalizeScore(value)) : "—";
  const accessibleName = hasValue ? `Nota ${shownValue} de 100` : "Ainda sem nota";

  return (
    <span className={[styles.score, styles[size]].join(" ")} role="img" aria-label={accessibleName}>
      {shownValue}
    </span>
  );
}
