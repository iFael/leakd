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

const SEVERITY_DOT_COLORS: Readonly<Record<SeverityLevel, string>> = {
  critical: "bg-severity-critical",
  high: "bg-severity-high",
  medium: "bg-severity-medium",
  low: "bg-severity-low",
};

export interface SeverityIndicatorProps {
  readonly severity: SeverityLevel;
}

/** Bolinha com o nome da gravidade de um problema. A cor sempre vem com o texto. */
export function SeverityIndicator({ severity }: SeverityIndicatorProps): ReactElement {
  return (
    <span className="inline-flex items-center gap-2 text-small text-muted-foreground">
      <span
        className={cn("size-1.5 flex-none rounded-full", SEVERITY_DOT_COLORS[severity])}
        aria-hidden="true"
      />
      {SEVERITY_LABELS[severity]}
    </span>
  );
}
