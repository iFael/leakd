import type { ReactElement, ReactNode } from "react";

import { AppShell } from "@/features/app-shell/app-shell";

interface PanelLayoutProps {
  readonly children: ReactNode;
}

export default function PanelLayout({ children }: PanelLayoutProps): ReactElement {
  return <AppShell>{children}</AppShell>;
}
