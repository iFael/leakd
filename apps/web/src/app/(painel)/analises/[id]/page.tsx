import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactElement } from "react";

import { AnalysisScreen } from "@/features/analysis/analysis-screen";
import { loadAnalysis } from "@/features/analysis/load-analysis";

export const metadata: Metadata = { title: "Resultado da análise" };

/** "Verificar de novo" começa a análise daqui e ela segue no servidor: até 300 segundos. */
export const maxDuration = 300;

interface AnalysisPageProps {
  readonly params: Promise<{ readonly id: string }>;
}

export default async function AnalysisPage({ params }: AnalysisPageProps): Promise<ReactElement> {
  const { id } = await params;
  const analysis = (await loadAnalysis(id)) ?? notFound();
  return <AnalysisScreen analysis={analysis} />;
}
