import type { Metadata } from "next";
import type { ReactElement } from "react";

import { PlansScreen } from "@/features/plans/plans-screen";

export const metadata: Metadata = { title: "Planos e pagamento" };

export default function PlansPage(): ReactElement {
  return <PlansScreen />;
}
