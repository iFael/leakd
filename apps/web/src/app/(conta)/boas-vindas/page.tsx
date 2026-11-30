import type { Metadata } from "next";
import type { ReactElement } from "react";

import { WelcomeScreen } from "@/features/welcome/welcome-screen";

export const metadata: Metadata = { title: "Boas-vindas" };

export default function WelcomePage(): ReactElement {
  return <WelcomeScreen />;
}
