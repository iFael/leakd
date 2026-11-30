import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactElement } from "react";

import { AnalysisScreen } from "@/features/analysis/analysis-screen";
import { findAnalysis } from "@/features/analysis/example-analysis";

export const metadata: Metadata = { title: "Resultado da análise" };

interface AnalysisPageProps {
  readonly params: Promise<{ readonly id: string }>;
}

export default async function AnalysisPage({ params }: AnalysisPageProps): Promise<ReactElement> {
  const { id } = await params;
  const analysis = findAnalysis(id) ?? notFound();
  return <AnalysisScreen analysis={analysis} />;
}
