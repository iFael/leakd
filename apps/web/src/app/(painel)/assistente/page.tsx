import type { Metadata } from "next";
import type { ReactElement } from "react";

import { ScreenPlaceholder } from "@/shared/screen-placeholder/screen-placeholder";

export const metadata: Metadata = { title: "No assistente e no terminal" };

export default function AssistantPage(): ReactElement {
  return (
    <ScreenPlaceholder
      title="No assistente e no terminal"
      description="Verifique sem sair de onde você cria: no seu assistente de IA ou com npx leakd."
    />
  );
}
