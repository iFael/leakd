import { Logo } from "@leakd/interface";
import type { ReactElement, ReactNode } from "react";

import styles from "./account-shell.module.css";

interface AccountShellProps {
  readonly children: ReactNode;
}

/** Moldura das telas de antes de entrar: só a logo, sem menu. */
export function AccountShell({ children }: AccountShellProps): ReactElement {
  return (
    <div className={styles.shell}>
      <Logo />
      <main className={styles.content}>{children}</main>
    </div>
  );
}
