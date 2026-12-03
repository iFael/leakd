import type { MonitoredApp, StoredAnalysis } from "@leakd/dados";
import type { Status } from "@leakd/interface";

import { describeLastCheck } from "./last-check";

/** Uma linha de "Meus apps": o app com o resultado da última verificação. */
export interface AppSummary {
  readonly id: string;
  readonly name: string;
  /** De onde o Leakd lê o app. Até a Etapa 5 é sempre o link. */
  readonly source: string;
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

// Faixas provisórias da nota. A Etapa 4 (motor) passa a decidir pelo peso das falhas.
const SECURE_FROM = 90;
const WARNING_FROM = 70;

function statusForScore(score: number): Status {
  if (score >= SECURE_FROM) {
    return "secure";
  }
  return score >= WARNING_FROM ? "warning" : "danger";
}

function statusFor(analysis: StoredAnalysis | null): Status {
  if (analysis === null || analysis.status === "unreachable") {
    return "idle";
  }
  if (analysis.status === "scanning" || analysis.score === null) {
    return "scanning";
  }
  return statusForScore(analysis.score);
}

/**
 * Sem nota, a bolinha é cinza. O nome padrão ("Não monitorado") só vale para app fora
 * da vigilância que nunca foi verificado; nos outros casos, diz o que houve de fato.
 */
function statusLabelFor(app: MonitoredApp, analysis: StoredAnalysis | null): string | null {
  if (analysis?.status === "unreachable") return "Não abriu";
  if (analysis === null && app.isMonitored) return "Vigiado";
  return null;
}

/** Junta o app e a última análise dele numa linha da tela. */
export function toAppSummary(
  app: MonitoredApp,
  latest: StoredAnalysis | null,
  now: Date,
): AppSummary {
  return {
    id: app.id,
    name: app.name,
    source: `link · ${new URL(app.address).host}`,
    score: latest?.score ?? null,
    status: statusFor(latest),
    statusLabel: statusLabelFor(app, latest),
    lastCheck: describeLastCheck(latest?.finishedAt ?? latest?.startedAt ?? null, now),
    analysisId: latest?.id ?? null,
    isProven: app.ownership.verifiedAt !== null,
    isMonitored: app.isMonitored,
  };
}

/** Resumo do topo da tela, como "4 apps · 1 precisa de atenção agora". */
export function summarizeApps(apps: readonly AppSummary[]): string {
  if (apps.length === 0) {
    return "Nenhum app vigiado ainda";
  }
  const appCount = apps.length === 1 ? "1 app" : `${String(apps.length)} apps`;
  const dangerCount = apps.filter((app) => app.status === "danger").length;
  if (dangerCount === 0) {
    return `${appCount} · nenhum precisa de atenção agora`;
  }
  const verb = dangerCount === 1 ? "precisa" : "precisam";
  return `${appCount} · ${String(dangerCount)} ${verb} de atenção agora`;
}
