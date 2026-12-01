import { Logo } from "@leakd/interface";
import type { ReactElement, ReactNode } from "react";

interface AccountShellProps {
  readonly children: ReactNode;
}

/** Moldura das telas de antes de entrar: só a logo, sem menu. */
export function AccountShell({ children }: AccountShellProps): ReactElement {
  return (
    <div className="flex min-h-screen flex-col items-center gap-12 px-6 py-16">
      <header>
        <Logo />
      </header>
      <main className="flex w-full justify-center">{children}</main>
    </div>
  );
}
