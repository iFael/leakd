"use client";

import { FOCUS_RING, cn } from "@leakd/interface";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactElement } from "react";

import { ROUTES } from "@/shared/routes/routes";

const NAVIGATION_LINKS = [
  { href: ROUTES.home, label: "Nova verificação" },
  { href: ROUTES.myApps, label: "Meus apps" },
] as const;

const NAVIGATION_LINK_CLASSES = cn(
  "rounded-sm text-body font-medium text-muted-foreground",
  "hover:text-foreground aria-[current=page]:text-foreground",
  FOCUS_RING,
);

const ACCOUNT_LINK_CLASSES = cn(
  "flex size-[34px] items-center justify-center rounded-full bg-surface-raised",
  "text-small font-semibold text-muted-foreground",
  FOCUS_RING,
);

/** Menu do topo. Marca a tela atual para quem usa leitor de tela. */
export function MainNavigation({ accountName }: { readonly accountName: string }): ReactElement {
  const pathname = usePathname();
  const initial = Array.from(accountName.trim())[0]?.toLocaleUpperCase("pt-BR") ?? "?";

  return (
    <nav aria-label="Menu principal" className="flex flex-wrap items-center gap-3 sm:gap-6">
      {NAVIGATION_LINKS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className={NAVIGATION_LINK_CLASSES}
          aria-current={pathname === link.href ? "page" : undefined}
        >
          {link.label}
        </Link>
      ))}
      <Link
        href={ROUTES.settings}
        className={ACCOUNT_LINK_CLASSES}
        aria-label="Configurações"
        aria-current={pathname === ROUTES.settings ? "page" : undefined}
      >
        {initial}
      </Link>
    </nav>
  );
}
