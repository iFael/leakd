import { useId } from "react";
import type { ReactElement, ReactNode } from "react";
import { cn } from "../utils/cn";

export interface CardProps {
  readonly title?: string;
  readonly className?: string;
  readonly children: ReactNode;
}

export function Card({ title, className, children }: CardProps): ReactElement {
  const titleId = useId();
  const hasTitle = title !== undefined;

  return (
    <section
      className={cn(
        "rounded-lg border border-border bg-surface p-6 font-sans text-foreground shadow-card",
        className,
      )}
      aria-labelledby={hasTitle ? titleId : undefined}
    >
      {hasTitle && (
        <h3 id={titleId} className="m-0 mb-4 text-h3 font-semibold">
          {title}
        </h3>
      )}
      {children}
    </section>
  );
}
