import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactElement } from "react";

import { loadAnalysis } from "@/features/analysis/load-analysis";
import { FindingScreen } from "@/features/finding/finding-screen";
import { locateFinding } from "@/features/finding/locate-finding";

export const metadata: Metadata = { title: "Resolver o problema" };

interface FindingPageProps {
  readonly params: Promise<{ readonly id: string; readonly problema: string }>;
}

export default async function FindingPage({ params }: FindingPageProps): Promise<ReactElement> {
  const { id, problema } = await params;
  const analysis = await loadAnalysis(id);
  if (analysis?.status !== "completed") {
    notFound();
  }
  const located = locateFinding(analysis, problema) ?? notFound();
  return <FindingScreen analysisId={analysis.id} appId={analysis.appId} located={located} />;
}
