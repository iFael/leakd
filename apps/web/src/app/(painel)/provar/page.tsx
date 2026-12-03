import type { Metadata } from "next";
import { redirect } from "next/navigation";
import type { ReactElement } from "react";

import { loadAppToProve } from "@/features/prove-ownership/load-app-to-prove";
import { ProveOwnershipScreen } from "@/features/prove-ownership/prove-ownership-screen";
import { ROUTES } from "@/shared/routes/routes";

export const metadata: Metadata = { title: "Provar que o app é seu" };

/** "Começar a verificação" começa a análise daqui e ela segue no servidor: até 300 segundos. */
export const maxDuration = 300;

interface ProveOwnershipPageProps {
  readonly searchParams: Promise<{ readonly app?: string | string[] }>;
}

/** Sem um app da pessoa na URL, ela volta para o Início para digitar o link. */
export default async function ProveOwnershipPage({
  searchParams,
}: ProveOwnershipPageProps): Promise<ReactElement> {
  const { app: appId } = await searchParams;
  const app = typeof appId === "string" ? await loadAppToProve(appId) : undefined;
  return app ? <ProveOwnershipScreen app={app} /> : redirect(ROUTES.home);
}
