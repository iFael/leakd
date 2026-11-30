import type { ReactElement } from "react";

import styles from "./screen-placeholder.module.css";

interface ScreenPlaceholderProps {
  readonly title: string;
  readonly description: string;
}

/** Lugar reservado de uma tela que ainda vai ser construída nesta etapa. */
export function ScreenPlaceholder({ title, description }: ScreenPlaceholderProps): ReactElement {
  return (
    <section className={styles.placeholder}>
      <h1 className={styles.title}>{title}</h1>
      <p className={styles.description}>{description}</p>
      <p className={styles.note}>Tela em construção.</p>
    </section>
  );
}
