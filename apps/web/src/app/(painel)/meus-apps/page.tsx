import type { Metadata } from "next";
import type { ReactElement } from "react";

import { ScreenPlaceholder } from "@/shared/screen-placeholder/screen-placeholder";

export const metadata: Metadata = { title: "Meus apps" };

export default function MyAppsPage(): ReactElement {
  return (
    <ScreenPlaceholder
      title="Meus apps"
      description="Todos os apps que você verificou, com a nota e o que precisa de atenção."
    />
  );
}
