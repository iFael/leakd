import type { Metadata } from "next";
import type { ReactElement } from "react";

import { PlansScreen } from "@/features/plans/plans-screen";

export const metadata: Metadata = { title: "Acesso gratuito" };

export default function PlansPage(): ReactElement {
  return <PlansScreen />;
}
