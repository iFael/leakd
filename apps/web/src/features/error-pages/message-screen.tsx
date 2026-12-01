import type { ReactElement, ReactNode } from "react";

interface MessageScreenProps {
  readonly title: string;
  readonly description: string;
  /** Botões ou links para a pessoa seguir. */
  readonly children: ReactNode;
}

/** Tela simples de aviso: título, explicação e o que fazer em seguida. */
export function MessageScreen({ title, description, children }: MessageScreenProps): ReactElement {
  return (
    <section className="flex w-full max-w-[480px] flex-col items-center gap-4 text-center">
      <h1 className="text-h1 font-extrabold tracking-[-0.02em]">{title}</h1>
      <p className="text-muted-foreground">{description}</p>
      <div className="flex gap-3 pt-2">{children}</div>
    </section>
  );
}
