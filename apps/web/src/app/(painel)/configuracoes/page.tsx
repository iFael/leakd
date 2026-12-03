import type { Metadata } from "next";
import type { ReactElement } from "react";

import { loadAccount, loadConnections } from "@/features/settings/load-account";
import { SettingsScreen, SettingsUnavailable } from "@/features/settings/settings-screen";

export const metadata: Metadata = { title: "Configurações" };

export default async function SettingsPage(): Promise<ReactElement> {
  const [account, connections] = await Promise.all([loadAccount(), loadConnections()]);
  if (!account.isSuccess) {
    return <SettingsUnavailable />;
  }
  return (
    <SettingsScreen
      account={{
        name: account.value.displayName,
        email: account.value.email,
        alerts: account.value.alerts,
      }}
      connections={connections}
    />
  );
}
