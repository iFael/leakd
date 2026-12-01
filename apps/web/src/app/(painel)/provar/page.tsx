import type { Metadata } from "next";
import { redirect } from "next/navigation";
import type { ReactElement } from "react";

import { ProveOwnershipScreen } from "@/features/prove-ownership/prove-ownership-screen";
import { normalizeAppAddress } from "@/shared/app-address/app-address";
import { ROUTES } from "@/shared/routes/routes";

export const metadata: Metadata = { title: "Provar que o app é seu" };

interface ProveOwnershipPageProps {
  readonly searchParams: Promise<{ readonly app?: string | string[] }>;
}

/** Sem um endereço válido na URL, a pessoa volta para o Início para digitar o link. */
export default async function ProveOwnershipPage({
  searchParams,
}: ProveOwnershipPageProps): Promise<ReactElement> {
  const { app } = await searchParams;
  const appAddress = typeof app === "string" ? normalizeAppAddress(app) : undefined;
  return appAddress ? <ProveOwnershipScreen appAddress={appAddress} /> : redirect(ROUTES.home);
}
