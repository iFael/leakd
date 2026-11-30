import type { Metadata } from "next";
import type { ReactElement } from "react";

import { ScreenPlaceholder } from "@/shared/screen-placeholder/screen-placeholder";

export const metadata: Metadata = { title: "Conectar plataforma" };

export default function ConnectPlatformPage(): ReactElement {
  return (
    <ScreenPlaceholder
      title="Conectar plataforma"
      description="Conecte onde o seu app está, só com permissão de leitura."
    />
  );
}
