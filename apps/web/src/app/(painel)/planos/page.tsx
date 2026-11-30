import type { Metadata } from "next";
import type { ReactElement } from "react";

import { ScreenPlaceholder } from "@/shared/screen-placeholder/screen-placeholder";

export const metadata: Metadata = { title: "Planos e pagamento" };

export default function PlansPage(): ReactElement {
  return (
    <ScreenPlaceholder
      title="Planos e pagamento"
      description="Escolha quantos apps verificar e com que frequência."
    />
  );
}
