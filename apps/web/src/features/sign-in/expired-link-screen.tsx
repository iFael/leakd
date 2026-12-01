import { Button } from "@leakd/interface";
import Link from "next/link";
import type { ReactElement } from "react";

import { ROUTES } from "@/shared/routes/routes";

/** O link do e-mail venceu, já foi usado ou o Google/GitHub não confirmou a entrada. */
export function ExpiredLinkScreen(): ReactElement {
  return (
    <section className="flex w-full max-w-[360px] flex-col items-center gap-5 text-center">
      <h1 className="text-h1 font-extrabold tracking-[-0.02em]">Este link venceu</h1>
      <p className="text-muted-foreground">
        Por segurança, cada link vale por pouco tempo e só uma vez. Peça um novo.
      </p>
      <Button asChild className="w-full">
        <Link href={ROUTES.signIn}>Pedir novo link</Link>
      </Button>
    </section>
  );
}
