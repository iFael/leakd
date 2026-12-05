import { cva } from "class-variance-authority";
import type { ReactElement } from "react";
import type { Status } from "../status-indicator/status-indicator";
import { cn } from "../utils/cn";

const scoreVariants = cva("font-extrabold text-foreground tabular-nums", {
  variants: {
    size: {
      large: "text-score tracking-[-0.06em] sm:text-[128px] sm:leading-[0.85]",
      medium: "text-h2 leading-none tracking-[-0.04em]",
    },
  },
});

export type ScoreSize = "large" | "medium";

export interface ScoreProps {
  /** Nota de 0 a 100. `null` quando o app ainda não foi verificado. */
  readonly value: number | null;
  readonly size?: ScoreSize;
  /** Usa o veredito real da análise, não uma segunda classificação por nota. */
  readonly status?: Status;
}

const SCORE_COLORS: Readonly<Record<Status, string>> = {
  secure: "text-status-secure",
  warning: "text-status-warning",
  danger: "text-status-danger",
  scanning: "text-status-scanning",
  idle: "text-status-idle",
};

const MINIMUM_SCORE = 0;
const MAXIMUM_SCORE = 100;

function normalizeScore(value: number): number {
  return Math.min(MAXIMUM_SCORE, Math.max(MINIMUM_SCORE, Math.round(value)));
}

/** A nota de 0 a 100 em destaque, com um nome claro para leitores de tela. */
export function Score({ value, size = "large", status }: ScoreProps): ReactElement {
  const hasValue = value !== null;
  const shownValue = hasValue ? String(normalizeScore(value)) : "—";
  const accessibleName = hasValue ? `Nota ${shownValue} de 100` : "Ainda sem nota";

  return (
    <span
      className={cn(scoreVariants({ size }), status && SCORE_COLORS[status])}
      role="img"
      aria-label={accessibleName}
    >
      {shownValue}
    </span>
  );
}
