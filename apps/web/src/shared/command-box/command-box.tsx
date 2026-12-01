import { cn } from "@leakd/interface";
import type { ReactElement } from "react";

import { CopyButton } from "@/shared/copy-button/copy-button";

interface CommandBoxProps {
  /** O texto que vai para a área de transferência. */
  readonly text: string;
  /** Diz o que está sendo copiado para quem usa leitor de tela. */
  readonly description: string;
  /** Aparece antes do texto, sem ser copiado. Por exemplo "$ " num comando de terminal. */
  readonly prefix?: string;
  readonly className?: string;
}

/** Um comando ou código curto em uma linha, com o botão de copiar ao lado. */
export function CommandBox({
  text,
  description,
  prefix = "",
  className,
}: CommandBoxProps): ReactElement {
  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-md border border-border bg-surface px-4 py-3",
        className,
      )}
    >
      <code className="min-w-0 flex-1 overflow-x-auto font-mono text-code whitespace-nowrap">
        {prefix}
        {text}
      </code>
      <CopyButton text={text} description={description} />
    </div>
  );
}
