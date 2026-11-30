import type { Metadata } from "next";
import type { ReactElement } from "react";

import { ScreenPlaceholder } from "@/shared/screen-placeholder/screen-placeholder";

export const metadata: Metadata = { title: "Resolver o problema" };

export default function FindingPage(): ReactElement {
  return (
    <ScreenPlaceholder
      title="Resolver o problema"
      description="O que é, por que importa e como corrigir, com um texto pronto para colar na sua IA."
    />
  );
}
