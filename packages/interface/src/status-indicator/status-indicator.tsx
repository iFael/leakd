import type { ReactElement } from "react";

import styles from "./status-indicator.module.css";

export type Status = "secure" | "warning" | "danger" | "scanning" | "idle";

/** Os nomes dos status vêm do guia de identidade. */
const STATUS_LABELS: Readonly<Record<Status, string>> = {
  secure: "Protegido",
  warning: "Atenção",
  danger: "Vazando",
  scanning: "Em análise",
  idle: "Não monitorado",
};

export interface StatusIndicatorProps {
  readonly status: Status;
  /** Troca o nome padrão do status, por exemplo "Precisa de atenção". */
  readonly label?: string;
}

/** Bolinha colorida com o nome do status. A cor nunca aparece sozinha, sempre com o texto. */
export function StatusIndicator({ status, label }: StatusIndicatorProps): ReactElement {
  return (
    <span className={styles.indicator}>
      <span className={[styles.dot, styles[status]].join(" ")} aria-hidden="true" />
      {label ?? STATUS_LABELS[status]}
    </span>
  );
}
