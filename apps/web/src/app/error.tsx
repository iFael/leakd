"use client";

import type { ReactElement } from "react";

import { AccountShell } from "@/features/account-shell/account-shell";
import { ErrorScreen } from "@/features/error-pages/error-screen";

interface ErrorPageProps {
  readonly reset: () => void;
}

export default function ErrorPage({ reset }: ErrorPageProps): ReactElement {
  return (
    <AccountShell>
      <ErrorScreen onRetry={reset} />
    </AccountShell>
  );
}
