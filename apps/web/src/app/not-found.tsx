import type { Metadata } from "next";
import type { ReactElement } from "react";

import { AccountShell } from "@/features/account-shell/account-shell";
import { NotFoundScreen } from "@/features/error-pages/not-found-screen";

export const metadata: Metadata = { title: "Página não encontrada" };

export default function NotFound(): ReactElement {
  return (
    <AccountShell>
      <NotFoundScreen />
    </AccountShell>
  );
}
