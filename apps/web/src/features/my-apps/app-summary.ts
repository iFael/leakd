import { STALE_ANALYSIS_MINUTES } from "@leakd/dados";
import type { MonitoredApp, AnalysisDetails } from "@leakd/dados";
import type { Status } from "@leakd/interface";

import { describeScore, hasSeriousFindings } from "@/features/analysis/describe-analysis";

import { describeLastCheck } from "./last-check";

/** Uma linha de "Meus apps": o app com o resultado da última verificação. */
export interface AppSummary {
  readonly id: string;
  readonly name: string;
  /** Endereço do app e tipos de fontes conectadas. */
  readonly source: string;
  readonly sourceKinds?: readonly string[];
  /** Nota de 0 a 100, ou null quando ainda não há nota. */
  readonly score: number | null;
  readonly status: Status;
  /** Troca o nome do status quando o padrão engana, ou null para o nome padrão. */
  readonly statusLabel: string | null;
  readonly lastCheck: string;
  /** A última análise, ou null quando o app ainda não foi verificado. */
  readonly analysisId: string | null;
  /** O dono já provou que o app é dele. Só app provado é analisado e vigiado. */
  readonly isProven: boolean;
  /** O vigia analisa o app de novo toda semana. */
  readonly isMonitored: boolean;
}

function verdictFor(
  analysis: AnalysisDetails | null,
  now: Date,
): { readonly status: Status; readonly label: string } {
  if (analysis === null) return { status: "idle", label: "Ainda não verificado" };
  if (analysis.status === "unreachable") return { status: "warning", label: "Não abriu" };
  if (analysis.status === "scanning") {
    return now.getTime() - analysis.startedAt.getTime() > STALE_ANALYSIS_MINUTES * 60_000
      ? { status: "warning", label: "Verificação interrompida" }
      : { status: "scanning", label: "Verificando" };
  }
  if (analysis.score === null) return { status: "warning", label: "Verificação incompleta" };
  return describeScore(
    analysis.score,
    hasSeriousFindings(analysis.findings),
    analysis.reports.length === 0 ||
      analysis.reports.some((report) => report.status === "inconclusive"),
  );
}

/** Junta o app e a última análise dele numa linha da tela. */
export function toAppSummary(
  app: MonitoredApp,
  latest: AnalysisDetails | null,
  now: Date,
): AppSummary {
  const verdict = verdictFor(latest, now);
  return {
    id: app.id,
    name: app.name,
    source: new URL(app.address).host,
    score: latest?.score ?? null,
    status: verdict.status,
    statusLabel: verdict.label,
    lastCheck: describeLastCheck(latest?.finishedAt ?? latest?.startedAt ?? null, now),
    analysisId: latest?.id ?? null,
    isProven: app.ownership.verifiedAt !== null,
    isMonitored: app.isMonitored,
  };
}

/** Resumo do topo da tela, como "4 apps · 1 precisa de atenção agora". */
export function summarizeApps(apps: readonly AppSummary[]): string {
  if (apps.length === 0) {
    return "Nenhum app cadastrado ainda";
  }
  const appCount = apps.length === 1 ? "1 app" : `${String(apps.length)} apps`;
  const dangerCount = apps.filter(
    (app) => app.status === "danger" || app.status === "warning" || app.status === "idle",
  ).length;
  if (dangerCount === 0) {
    return `${appCount} · nenhum exige atenção no momento`;
  }
  const verb = dangerCount === 1 ? "precisa" : "precisam";
  return `${appCount} · ${String(dangerCount)} ${verb} de atenção agora`;
}
