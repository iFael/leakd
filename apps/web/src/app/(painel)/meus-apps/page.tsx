import type { Metadata } from "next";
import type { ReactElement } from "react";

import { loadMyApps } from "@/features/my-apps/load-my-apps";
import { MyAppsScreen, MyAppsUnavailable } from "@/features/my-apps/my-apps-screen";

export const metadata: Metadata = { title: "Meus apps" };

// "Começar a verificação" roda a análise depois da resposta, no mesmo servidor.
export const maxDuration = 300;

export default async function MyAppsPage(): Promise<ReactElement> {
  const apps = await loadMyApps(new Date());
  return apps.isSuccess ? <MyAppsScreen apps={apps.value} /> : <MyAppsUnavailable />;
}
