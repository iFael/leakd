import type { ReactElement } from "react";

interface ScreenPlaceholderProps {
  readonly title: string;
  readonly description: string;
}

/** Lugar reservado de uma tela que ainda vai ser construída nesta etapa. */
export function ScreenPlaceholder({ title, description }: ScreenPlaceholderProps): ReactElement {
  return (
    <section className="flex w-full max-w-[760px] flex-col gap-3">
      <h1 className="text-display font-extrabold tracking-[-0.04em]">{title}</h1>
      <p className="max-w-[600px] text-body-lg text-muted-foreground">{description}</p>
      <p className="mt-6 text-small text-muted-foreground">Tela em construção.</p>
    </section>
  );
}
