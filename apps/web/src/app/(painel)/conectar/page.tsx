import type { Metadata } from "next";
import type { ReactElement } from "react";

import { ConnectPlatformScreen } from "@/features/connect-platform/connect-platform-screen";
import { findPlatform } from "@/shared/platforms/platforms";

export const metadata: Metadata = { title: "Conectar plataforma" };

const DEFAULT_PLATFORM = "GitHub";

interface ConnectPlatformPageProps {
  readonly searchParams: Promise<{ readonly plataforma?: string | string[] }>;
}

export default async function ConnectPlatformPage({
  searchParams,
}: ConnectPlatformPageProps): Promise<ReactElement> {
  const { plataforma } = await searchParams;
  const platform = findPlatform(typeof plataforma === "string" ? plataforma : undefined);
  return <ConnectPlatformScreen platform={platform ?? DEFAULT_PLATFORM} />;
}
