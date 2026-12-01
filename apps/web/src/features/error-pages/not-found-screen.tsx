import { Button } from "@leakd/interface";
import Link from "next/link";
import type { ReactElement } from "react";

import { ROUTES } from "@/shared/routes/routes";

import { MessageScreen } from "./message-screen";

/** Endereço que não existe: explica e leva de volta ao início. */
export function NotFoundScreen(): ReactElement {
  return (
    <MessageScreen
      title="Página não encontrada"
      description="Esse endereço não existe ou mudou de lugar. Confira o link ou volte para o início."
    >
      <Button asChild>
        <Link href={ROUTES.home}>Voltar para o início</Link>
      </Button>
    </MessageScreen>
  );
}
