import type { Metadata } from "next";
import type { ReactElement } from "react";

import { ScreenPlaceholder } from "@/shared/screen-placeholder/screen-placeholder";

export const metadata: Metadata = { title: "Boas-vindas" };

export default function WelcomePage(): ReactElement {
  return (
    <ScreenPlaceholder
      title="Boas-vindas"
      description="Um passo rápido para o Leakd entender o seu app antes da primeira verificação."
    />
  );
}
