import { FOCUS_RING, cn } from "@leakd/interface";
import Link from "next/link";
import type { ReactElement } from "react";

interface BackLinkProps {
  readonly href: string;
  /** O texto depois da seta, por exemplo "Voltar ao resultado". */
  readonly label?: string;
}

/** Link discreto para a tela anterior, no topo da tela. */
export function BackLink({ href, label = "Voltar" }: BackLinkProps): ReactElement {
  return (
    <Link
      className={cn(
        "self-start rounded-sm text-muted-foreground hover:text-foreground",
        FOCUS_RING,
      )}
      href={href}
    >
      ← {label}
    </Link>
  );
}
