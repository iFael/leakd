import type { Metadata } from "next";
import type { ReactElement } from "react";

import { EXAMPLE_APPS } from "@/features/my-apps/example-apps";
import { MyAppsScreen } from "@/features/my-apps/my-apps-screen";

export const metadata: Metadata = { title: "Meus apps" };

/** Na demonstração, o endereço /meus-apps?exemplo=vazio mostra a tela de quem ainda não tem apps. */
const EMPTY_EXAMPLE = "vazio";

interface MyAppsPageProps {
  readonly searchParams: Promise<{ readonly exemplo?: string | string[] }>;
}

export default async function MyAppsPage({ searchParams }: MyAppsPageProps): Promise<ReactElement> {
  const { exemplo } = await searchParams;
  return <MyAppsScreen apps={exemplo === EMPTY_EXAMPLE ? [] : EXAMPLE_APPS} />;
}
