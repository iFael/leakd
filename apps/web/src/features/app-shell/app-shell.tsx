import { FOCUS_RING, Logo } from "@leakd/interface";
import Link from "next/link";
import type { ReactElement, ReactNode } from "react";

import { ROUTES } from "@/shared/routes/routes";

import { MainNavigation } from "./main-navigation";

interface AppShellProps {
  readonly children: ReactNode;
}

/** Moldura das telas de quem já entrou: logo, menu e o conteúdo da tela. */
export function AppShell({ children }: AppShellProps): ReactElement {
  return (
    <div className="flex min-h-screen flex-col">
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
      <main className="flex flex-1 justify-center px-6 pt-12 pb-16">{children}</main>
    </div>
  );
}
