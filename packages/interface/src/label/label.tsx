import { Label as LabelPrimitive } from "radix-ui";
import type { ComponentProps, ReactElement } from "react";
import { cn } from "../utils/cn";

export type LabelProps = ComponentProps<typeof LabelPrimitive.Root>;

/** Rótulo de um campo. Clicar nele leva o foco para o campo ligado pelo htmlFor. */
export function Label({ className, ...labelProps }: LabelProps): ReactElement {
  return (
    <LabelPrimitive.Root
      className={cn("text-small font-semibold text-foreground", className)}
      {...labelProps}
    />
  );
}
