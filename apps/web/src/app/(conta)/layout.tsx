import type { ReactElement, ReactNode } from "react";

import { AccountShell } from "@/features/account-shell/account-shell";

interface AccountLayoutProps {
  readonly children: ReactNode;
}

export default function AccountLayout({ children }: AccountLayoutProps): ReactElement {
  return <AccountShell>{children}</AccountShell>;
}
