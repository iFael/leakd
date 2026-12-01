import type { Metadata } from "next";
import type { ReactElement } from "react";

import { SettingsScreen } from "@/features/settings/settings-screen";

export const metadata: Metadata = { title: "Configurações" };

export default function SettingsPage(): ReactElement {
  return <SettingsScreen />;
}
