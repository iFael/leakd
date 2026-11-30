"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactElement } from "react";

import { ROUTES } from "@/shared/routes/routes";

import styles from "./app-shell.module.css";

const NAVIGATION_LINKS = [
  { href: ROUTES.home, label: "Nova verificação" },
  { href: ROUTES.myApps, label: "Meus apps" },
] as const;

/** Menu do topo. Marca a tela atual para quem usa leitor de tela. */
export function MainNavigation(): ReactElement {
  const pathname = usePathname();

  return (
    <nav aria-label="Menu principal" className={styles.navigation}>
      {NAVIGATION_LINKS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className={styles.navigationLink}
          aria-current={pathname === link.href ? "page" : undefined}
        >
          {link.label}
        </Link>
      ))}
      <Link
        href={ROUTES.settings}
        className={styles.accountLink}
        aria-label="Configurações"
        aria-current={pathname === ROUTES.settings ? "page" : undefined}
      >
        R
      </Link>
    </nav>
  );
}
