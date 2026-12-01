import { FOCUS_RING, Logo, cn } from "@leakd/interface";
import Link from "next/link";
import type { ReactElement, ReactNode } from "react";

import { ROUTES } from "@/shared/routes/routes";

import { MainNavigation } from "./main-navigation";

interface AppShellProps {
  readonly children: ReactNode;
}

const MAIN_CONTENT_ID = "conteudo";

/** Só aparece ao navegar pelo teclado: pula o menu e vai direto para a tela. */
const SKIP_LINK_CLASSES = cn(
  "sr-only rounded-sm bg-surface-raised text-foreground",
  "focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-10 focus:px-4 focus:py-2",
  FOCUS_RING,
);

/** Moldura das telas de quem já entrou: logo, menu e o conteúdo da tela. */
export function AppShell({ children }: AppShellProps): ReactElement {
  return (
    <div className="flex min-h-screen flex-col">
      <a href={`#${MAIN_CONTENT_ID}`} className={SKIP_LINK_CLASSES}>
        Pular para o conteúdo
      </a>
      <header className="flex flex-wrap items-center justify-between gap-4 px-8 py-6">
        <Link
          href={ROUTES.home}
          className={`rounded-sm ${FOCUS_RING}`}
          aria-label="Leakd, ir para o início"
        >
          <Logo />
        </Link>
        <MainNavigation />
      </header>
      <main id={MAIN_CONTENT_ID} className="flex flex-1 justify-center px-6 pt-12 pb-16">
        {children}
      </main>
    </div>
  );
}
