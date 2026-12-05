import type { ReactElement, ReactNode } from "react";

import { loadAccount } from "@/features/settings/load-account";
import { AppShell } from "@/features/app-shell/app-shell";

interface PanelLayoutProps {
  readonly children: ReactNode;
}

export default async function PanelLayout({ children }: PanelLayoutProps): Promise<ReactElement> {
  const account = await loadAccount();
  return (
    <AppShell accountName={account.isSuccess ? account.value.displayName : ""}>{children}</AppShell>
  );
}
