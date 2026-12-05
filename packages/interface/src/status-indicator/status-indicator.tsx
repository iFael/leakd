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

const STATUS_COLORS: Readonly<Record<Status, string>> = {
  secure: "bg-status-secure-surface text-status-secure",
  warning: "bg-status-warning-surface text-status-warning",
  danger: "bg-status-danger-surface text-status-danger",
  scanning: "bg-status-scanning-surface text-status-scanning",
  idle: "bg-status-idle-surface text-status-idle",
};

const STATUS_ICONS: Readonly<Record<Status, string>> = {
  secure: "✓",
  warning: "!",
  danger: "×",
  scanning: "…",
  idle: "—",
};

export interface StatusIndicatorProps {
  readonly status: Status;
  /** Troca o nome padrão do status, por exemplo "Precisa de atenção". */
  readonly label?: string;
}

/** O ícone e o texto identificam o veredito sem depender apenas da cor. */
export function StatusIndicator({ status, label }: StatusIndicatorProps): ReactElement {
  return (
    <span
      className={cn(
        "inline-flex w-fit max-w-full items-center gap-2 rounded-sm px-2 py-1 text-label font-semibold uppercase",
        STATUS_COLORS[status],
      )}
    >
      <span aria-hidden="true" className="shrink-0">
        {STATUS_ICONS[status]}
      </span>
      <span className="min-w-0 wrap-anywhere">{label ?? STATUS_LABELS[status]}</span>
    </span>
  );
}
