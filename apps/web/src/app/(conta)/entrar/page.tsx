import type { Metadata } from "next";
import type { ReactElement } from "react";

import { ScreenPlaceholder } from "@/shared/screen-placeholder/screen-placeholder";

export const metadata: Metadata = { title: "Entrar ou criar conta" };

export default function SignInPage(): ReactElement {
  return (
    <ScreenPlaceholder
      title="Entrar ou criar conta"
      description="Entre com Google, GitHub ou e-mail para ver e guardar as análises dos seus apps."
    />
  );
}
