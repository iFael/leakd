import { Button } from "@leakd/interface";
import Link from "next/link";
import type { ReactElement } from "react";

import { ROUTES } from "@/shared/routes/routes";

/** Mantém os links antigos válidos sem expor fluxos comerciais adiados. */
export function PlansScreen(): ReactElement {
  return (
    <section className="flex w-full max-w-[640px] flex-col gap-4">
      <h1 className="text-h1 font-extrabold">O Leakd é gratuito</h1>
      <p className="text-muted-foreground">
        Nesta fase não há cobrança, assinatura ou planos pagos disponíveis.
      </p>
      <Button asChild className="self-start">
        <Link href={ROUTES.myApps}>Ir para Meus apps</Link>
      </Button>
    </section>
  );
}
