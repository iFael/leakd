import { useId } from "react";
import type { ReactElement, ReactNode } from "react";
import { cn } from "../utils/cn";

export interface CardProps {
  readonly title?: string;
  /** Nível do título na página: 2 logo abaixo do título da tela, 3 dentro de outra seção. */
  readonly headingLevel?: 2 | 3;
  readonly className?: string;
  readonly children: ReactNode;
}

export function Card({ title, headingLevel = 2, className, children }: CardProps): ReactElement {
  const titleId = useId();
  const hasTitle = title !== undefined;
  const Heading = headingLevel === 2 ? "h2" : "h3";

  return (
    <section
      className={cn(
        "rounded-lg border border-border bg-surface p-6 font-sans text-foreground shadow-card",
        className,
      )}
      aria-labelledby={hasTitle ? titleId : undefined}
    >
      {hasTitle && (
        <Heading id={titleId} className="mb-4 text-h3 font-semibold">
          {title}
        </Heading>
      )}
      {children}
    </section>
  );
}
