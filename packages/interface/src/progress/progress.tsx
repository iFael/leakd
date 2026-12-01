import { cva } from "class-variance-authority";
import { Progress as ProgressPrimitive } from "radix-ui";
import type { ReactElement } from "react";
import { cn } from "../utils/cn";

const indicatorVariants = cva("h-full w-full transition-transform", {
  variants: {
    tone: {
      primary: "bg-primary",
      foreground: "bg-foreground",
    },
  },
  defaultVariants: { tone: "primary" },
});

export type ProgressTone = "primary" | "foreground";

export interface ProgressProps {
  readonly value: number;
  readonly max: number;
  /** Nome da barra para leitores de tela, por exemplo "Andamento da análise". */
  readonly label: string;
  /** Como o andamento é lido em voz alta, por exemplo "2 de 6 passos". */
  readonly valueText: string;
  readonly tone?: ProgressTone;
  readonly className?: string;
}

/** Barra de andamento. A parte preenchida mostra quanto já foi feito. */
export function Progress({
  value,
  max,
  label,
  valueText,
  tone,
  className,
}: ProgressProps): ReactElement {
  const missingPercent = 100 - (Math.min(Math.max(value, 0), max) / max) * 100;

  return (
    <ProgressPrimitive.Root
      className={cn("h-2 w-full overflow-hidden rounded-full bg-border", className)}
      value={value}
      max={max}
      aria-label={label}
      getValueLabel={() => valueText}
    >
      <ProgressPrimitive.Indicator
        className={indicatorVariants({ tone })}
        style={{ transform: `translateX(-${String(missingPercent)}%)` }}
      />
    </ProgressPrimitive.Root>
  );
}
