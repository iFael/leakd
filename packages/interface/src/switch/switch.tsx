import { Switch as SwitchPrimitive } from "radix-ui";
import type { ComponentProps, ReactElement } from "react";
import { cn } from "../utils/cn";
import { FOCUS_RING } from "../utils/focus-ring";

export type SwitchProps = ComponentProps<typeof SwitchPrimitive.Root>;

/** Chave de ligar e desligar. Sempre ligada a um rótulo (Label com htmlFor, ou aria-label). */
export function Switch({ className, ...switchProps }: SwitchProps): ReactElement {
  return (
    <SwitchPrimitive.Root
      className={cn(
        "inline-flex h-[26px] w-11 shrink-0 cursor-pointer items-center rounded-full bg-border p-[3px]",
        "disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary",
        FOCUS_RING,
        className,
      )}
      {...switchProps}
    >
      <SwitchPrimitive.Thumb
        className={cn(
          "size-5 rounded-full bg-muted-foreground transition-transform",
          "data-[state=checked]:translate-x-[18px] data-[state=checked]:bg-primary-foreground",
        )}
      />
    </SwitchPrimitive.Root>
  );
}
