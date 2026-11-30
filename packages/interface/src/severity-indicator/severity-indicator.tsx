import type { ReactElement } from "react";

import styles from "./severity-indicator.module.css";

export type SeverityLevel = "critical" | "high" | "medium" | "low";

/** Os nomes da gravidade, em linguagem simples. */
const SEVERITY_LABELS: Readonly<Record<SeverityLevel, string>> = {
  critical: "Crítico",
  high: "Grave",
  medium: "Médio",
  low: "Baixo",
};

export interface SeverityIndicatorProps {
  readonly severity: SeverityLevel;
}

/** Bolinha com o nome da gravidade de um problema. A cor sempre vem com o texto. */
export function SeverityIndicator({ severity }: SeverityIndicatorProps): ReactElement {
  return (
    <span className={styles.indicator}>
      <span className={[styles.dot, styles[severity]].join(" ")} aria-hidden="true" />
      {SEVERITY_LABELS[severity]}
    </span>
  );
}
