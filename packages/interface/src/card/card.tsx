import { useId } from "react";
import type { ReactElement, ReactNode } from "react";

import styles from "./card.module.css";

export interface CardProps {
  readonly title?: string;
  readonly children: ReactNode;
}

export function Card({ title, children }: CardProps): ReactElement {
  const titleId = useId();
  const hasTitle = title !== undefined;

  return (
    <section className={styles.card} aria-labelledby={hasTitle ? titleId : undefined}>
      {hasTitle && (
        <h3 id={titleId} className={styles.title}>
          {title}
        </h3>
      )}
      {children}
    </section>
  );
}
