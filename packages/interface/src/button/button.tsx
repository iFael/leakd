import { cva } from "class-variance-authority";
import type { VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import type { ButtonHTMLAttributes, ReactElement } from "react";
import { cn } from "../utils/cn";
import { FOCUS_RING } from "../utils/focus-ring";

const buttonVariants = cva(
  [
    "inline-flex cursor-pointer items-center justify-center gap-2 rounded-md border border-transparent",
    "px-4 py-2 font-sans text-body font-semibold no-underline",
    FOCUS_RING,
    "disabled:cursor-not-allowed disabled:opacity-50",
  ],
  {
    variants: {
      /**
       * "primary" é a ação principal da tela (só uma por tela); "secondary" é o resto;
       * "link" parece texto na cor da marca, para ações no meio de uma frase.
       */
      variant: {
        primary: "bg-primary text-primary-foreground hover:not-disabled:shadow-glow",
        secondary:
          "border-border bg-transparent text-foreground hover:not-disabled:bg-surface-raised",
        link: "rounded-sm border-0 bg-transparent p-0 text-[length:inherit] leading-[inherit] text-primary",
      },
    },
    defaultVariants: { variant: "primary" },
  },
);

export type ButtonVariant = NonNullable<VariantProps<typeof buttonVariants>["variant"]>;

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  readonly variant?: ButtonVariant;
  /** Aplica o visual do botão no filho (por exemplo um link), sem criar um <button>. */
  readonly asChild?: boolean;
}

export function Button({
  variant,
  asChild: shouldUseChild = false,
  type = "button",
  className,
  ...buttonProps
}: ButtonProps): ReactElement {
  const classNames = cn(buttonVariants({ variant }), className);
  if (shouldUseChild) {
    return <Slot.Root className={classNames} {...buttonProps} />;
  }
  return <button type={type} className={classNames} {...buttonProps} />;
}
