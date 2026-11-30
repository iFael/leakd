import type { Metadata } from "next";
import type { ReactElement } from "react";

import { ScreenPlaceholder } from "@/shared/screen-placeholder/screen-placeholder";

export const metadata: Metadata = { title: "Resultado da análise" };

export default function AnalysisPage(): ReactElement {
  return (
    <ScreenPlaceholder
      title="Resultado da análise"
      description="A nota de 0 a 100 e os problemas encontrados, do mais grave ao mais leve."
    />
  );
}
