import type { ReactElement } from "react";
import { cn } from "../utils/cn";

export type SeverityLevel = "critical" | "high" | "medium" | "low";

/** Os nomes da gravidade, em linguagem simples. */
const SEVERITY_LABELS: Readonly<Record<SeverityLevel, string>> = {
  critical: "Crítico",
  high: "Grave",
  medium: "Médio",
  low: "Baixo",
};

const SEVERITY_COLORS: Readonly<Record<SeverityLevel, string>> = {
  critical: "bg-status-danger-surface text-severity-critical",
  high: "bg-severity-high-surface text-severity-high",
  medium: "bg-status-warning-surface text-severity-medium",
  low: "bg-severity-low-surface text-severity-low",
};

export interface SeverityIndicatorProps {
  readonly severity: SeverityLevel;
}

/** A gravidade é identificada pelo texto e pela cor, com ícone decorativo. */
export function SeverityIndicator({ severity }: SeverityIndicatorProps): ReactElement {
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center gap-2 rounded-sm px-2 py-1 text-label font-semibold uppercase",
        SEVERITY_COLORS[severity],
      )}
    >
      <span aria-hidden="true">!</span>
      <span>{SEVERITY_LABELS[severity]}</span>
    </span>
  );
}
