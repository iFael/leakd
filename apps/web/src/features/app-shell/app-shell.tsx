import { Logo } from "@leakd/interface";
import Link from "next/link";
import type { ReactElement, ReactNode } from "react";

import { ROUTES } from "@/shared/routes/routes";

import styles from "./app-shell.module.css";
import { MainNavigation } from "./main-navigation";

interface AppShellProps {
  readonly children: ReactNode;
}

/** Moldura das telas de quem já entrou: logo, menu e o conteúdo da tela. */
export function AppShell({ children }: AppShellProps): ReactElement {
  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <Link href={ROUTES.home} aria-label="Leakd, ir para o início">
          <Logo />
        </Link>
        <MainNavigation />
      </header>
      <main className={styles.content}>{children}</main>
    </div>
  );
}
