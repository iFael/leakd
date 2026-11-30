import type { Metadata } from "next";
import type { ReactElement } from "react";

import { ScreenPlaceholder } from "@/shared/screen-placeholder/screen-placeholder";

export const metadata: Metadata = { title: "Configurações" };

export default function SettingsPage(): ReactElement {
  return (
    <ScreenPlaceholder
      title="Configurações"
      description="Sua conta, os alertas e as plataformas conectadas."
    />
  );
}
