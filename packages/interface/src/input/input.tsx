import type { InputHTMLAttributes, ReactElement } from "react";
import { cn } from "../utils/cn";

export type InputProps = InputHTMLAttributes<HTMLInputElement>;

/** Campo de texto simples. Para um campo com rótulo e erro, use o TextField. */
export function Input({ className, ...inputProps }: InputProps): ReactElement {
  return (
    <input
      className={cn(
        "rounded-md border border-border bg-surface-raised px-3 py-2",
        "font-[inherit] text-body text-foreground",
        "focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none",
        "aria-invalid:border-status-danger",
        className,
      )}
      {...inputProps}
    />
  );
}
