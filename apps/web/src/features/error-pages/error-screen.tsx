"use client";

import { Button } from "@leakd/interface";
import Link from "next/link";
import type { ReactElement } from "react";

import { ROUTES } from "@/shared/routes/routes";

import { MessageScreen } from "./message-screen";

interface ErrorScreenProps {
  readonly onRetry: () => void;
}

/** Erro inesperado: não mostra detalhes técnicos, só como seguir. */
export function ErrorScreen({ onRetry }: ErrorScreenProps): ReactElement {
  return (
    <MessageScreen
      title="Algo deu errado"
      description="Não conseguimos mostrar esta página agora. Tente de novo em alguns segundos."
    >
      <Button onClick={onRetry}>Tentar de novo</Button>
      <Button asChild variant="secondary">
        <Link href={ROUTES.home}>Voltar para o início</Link>
      </Button>
    </MessageScreen>
  );
}
