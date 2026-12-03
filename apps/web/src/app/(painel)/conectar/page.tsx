import type { Metadata } from "next";
import type { ReactElement } from "react";

import { CONNECT_ERRORS, isConnectError } from "@/features/connect-platform/connect-errors";
import { ConnectPlatformScreen } from "@/features/connect-platform/connect-platform-screen";
import { findConnectorId } from "@/features/connect-platform/find-connector-id";
import { loadLinkedAccounts } from "@/features/connect-platform/load-linked-accounts";
import { findPlatform } from "@/shared/platforms/platforms";

export const metadata: Metadata = { title: "Conectar plataforma" };

const DEFAULT_PLATFORM = "GitHub";

interface ConnectPlatformPageProps {
  readonly searchParams: Promise<{
    readonly plataforma?: string | string[];
    readonly erro?: string | string[];
  }>;
}

export default async function ConnectPlatformPage({
  searchParams,
}: ConnectPlatformPageProps): Promise<ReactElement> {
  const { plataforma, erro } = await searchParams;
  const platform =
    findPlatform(typeof plataforma === "string" ? plataforma : undefined) ?? DEFAULT_PLATFORM;
  const error = typeof erro === "string" ? erro : undefined;
  const connectorId = findConnectorId(platform);
  return (
    <ConnectPlatformScreen
      platform={platform}
      connectorId={connectorId}
      linkedAccounts={connectorId === undefined ? [] : await loadLinkedAccounts(connectorId)}
      errorMessage={isConnectError(error) ? CONNECT_ERRORS[error] : undefined}
    />
  );
}
