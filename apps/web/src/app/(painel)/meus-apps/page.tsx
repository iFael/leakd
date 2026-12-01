import type { Metadata } from "next";
import type { ReactElement } from "react";

import { MyAppsScreen } from "@/features/my-apps/my-apps-screen";

export const metadata: Metadata = { title: "Meus apps" };

export default function MyAppsPage(): ReactElement {
  return <MyAppsScreen />;
}
