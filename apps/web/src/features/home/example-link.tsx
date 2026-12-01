import { FOCUS_RING, cn } from "@leakd/interface";
import Link from "next/link";
import type { ReactElement } from "react";

import { ROUTES } from "@/shared/routes/routes";

/** Link discreto para a tela que mostra como o resultado aparece no assistente e no terminal. */
export function ExampleLink({ children }: { readonly children: string }): ReactElement {
  return (
    <Link
      className={cn("self-start rounded-sm hover:text-primary", FOCUS_RING)}
      href={ROUTES.assistant}
    >
      {children}
    </Link>
  );
}
