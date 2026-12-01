import type { ReactElement } from "react";
import { cn } from "../utils/cn";

export type Status = "secure" | "warning" | "danger" | "scanning" | "idle";

/** Os nomes dos status vêm do guia de identidade. */
const STATUS_LABELS: Readonly<Record<Status, string>> = {
  secure: "Protegido",
  warning: "Atenção",
  danger: "Vazando",
  scanning: "Em análise",
  idle: "Não monitorado",
};

const STATUS_DOT_COLORS: Readonly<Record<Status, string>> = {
  secure: "bg-status-secure",
  warning: "bg-status-warning",
  danger: "bg-status-danger",
  scanning: "bg-status-scanning",
  idle: "bg-status-idle",
};

export interface StatusIndicatorProps {
  readonly status: Status;
  /** Troca o nome padrão do status, por exemplo "Precisa de atenção". */
  readonly label?: string;
}

/** Bolinha colorida com o nome do status. A cor nunca aparece sozinha, sempre com o texto. */
export function StatusIndicator({ status, label }: StatusIndicatorProps): ReactElement {
  return (
    <span className="inline-flex items-center gap-2 text-body font-semibold text-foreground">
      <span
        className={cn("size-2 flex-none rounded-full", STATUS_DOT_COLORS[status])}
        aria-hidden="true"
      />
      {label ?? STATUS_LABELS[status]}
    </span>
  );
}
