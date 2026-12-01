import type { Metadata } from "next";
import type { ReactElement } from "react";

import { NotFoundScreen } from "@/features/error-pages/not-found-screen";

export const metadata: Metadata = { title: "Página não encontrada" };

/** Dentro do painel a moldura (logo e menu) já existe, então só a mensagem aparece. */
export default function PanelNotFound(): ReactElement {
  return <NotFoundScreen />;
}
