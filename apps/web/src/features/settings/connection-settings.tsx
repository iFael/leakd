import { Button, Card } from "@leakd/interface";
import Link from "next/link";
import type { ReactElement } from "react";

import { ROUTES } from "@/shared/routes/routes";

/** As plataformas ligadas ao Leakd. Até a Etapa 5 nenhuma conexão existe de verdade. */
export function ConnectionSettings(): ReactElement {
  return (
    <Card title="Conexões">
      <p className="text-muted-foreground">Nenhuma plataforma conectada ainda.</p>
      <Button asChild variant="link" className="mt-4">
        <Link href={ROUTES.home}>+ Conectar uma plataforma</Link>
      </Button>
    </Card>
  );
}
