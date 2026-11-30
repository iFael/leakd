import type { Metadata } from "next";
import type { ReactElement } from "react";

import { ScreenPlaceholder } from "@/shared/screen-placeholder/screen-placeholder";

export const metadata: Metadata = { title: "Provar que o app é seu" };

export default function ProveOwnershipPage(): ReactElement {
  return (
    <ScreenPlaceholder
      title="Provar que o app é seu"
      description="Antes de verificar pelo link, o Leakd confirma que o app é seu. Assim ninguém analisa o app dos outros."
    />
  );
}
