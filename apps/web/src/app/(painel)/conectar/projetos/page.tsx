import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactElement } from "react";

import { loadPlatformProjects } from "@/features/connect-platform/load-platform-projects";
import { PlatformProjectsScreen } from "@/features/connect-platform/platform-projects-screen";

export const metadata: Metadata = { title: "Escolher projeto" };

const CONNECTION_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

interface PlatformProjectsPageProps {
  readonly searchParams: Promise<{ readonly conexao?: string | string[] }>;
}

export default async function PlatformProjectsPage({
  searchParams,
}: PlatformProjectsPageProps): Promise<ReactElement> {
  const { conexao } = await searchParams;
  if (typeof conexao !== "string" || !CONNECTION_ID.test(conexao)) notFound();
  const loaded = await loadPlatformProjects(conexao);
  if (loaded.status === "not-found") notFound();
  return <PlatformProjectsScreen loaded={loaded} />;
}
