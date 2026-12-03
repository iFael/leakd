import type { OwnershipMethod, Result } from "@leakd/motor";

import { ANALYSIS_STATUSES } from "../contract/records";
import type {
  Account,
  AnalysisStatus,
  MonitoredApp,
  OwnershipProof,
  StoredAnalysis,
} from "../contract/records";
import type { AnalysisRow, AppRow, ProfileRow } from "./rows";

/** Traduz as linhas do banco (nomes do Supabase) para os registros do contrato. */
export function toAccount(row: ProfileRow, email: string): Account {
  return {
    id: row.id,
    displayName: row.display_name,
    email,
    hasSeenWelcome: row.has_seen_welcome,
    alerts: {
      newProblemEmail: row.alert_new_problem_email,
      weeklySummary: row.alert_weekly_summary,
    },
  };
}

export function toMonitoredApp(row: AppRow): MonitoredApp {
  return {
    id: row.id,
    name: row.name,
    address: row.address,
    isMonitored: row.is_monitored,
    createdAt: new Date(row.created_at),
    ownership: toOwnershipProof(row),
  };
}

/** Todos os jeitos de prova que o motor conhece. O tipo obriga a lista a ficar completa. */
const KNOWN_OWNERSHIP_METHODS: Readonly<Record<OwnershipMethod, true>> = {
  "meta-tag": true,
  "dns-txt": true,
  hosting: true,
};

/** Uma prova incompleta ou de um jeito desconhecido conta como "ainda não provado". */
function toOwnershipProof(row: AppRow): OwnershipProof {
  const method = row.ownership_method;
  const verifiedAt = row.ownership_verified_at;
  const isProven = isOwnershipMethod(method) && verifiedAt !== null;
  return {
    token: row.ownership_token,
    method: isProven ? method : null,
    verifiedAt: isProven ? new Date(verifiedAt) : null,
  };
}

function isOwnershipMethod(method: string | null): method is OwnershipMethod {
  return method !== null && Object.hasOwn(KNOWN_OWNERSHIP_METHODS, method);
}

/** O banco já barra situações estranhas, mas a tradução confere de novo antes de confiar. */
export function toStoredAnalysis(row: AnalysisRow): Result<StoredAnalysis> {
  if (!isAnalysisStatus(row.status)) {
    return { isSuccess: false, reason: `Situação de análise desconhecida: ${row.status}` };
  }
  return {
    isSuccess: true,
    value: {
      id: row.id,
      appId: row.app_id,
      status: row.status,
      score: row.score,
      startedAt: new Date(row.started_at),
      finishedAt: row.finished_at === null ? null : new Date(row.finished_at),
    },
  };
}

function isAnalysisStatus(status: string): status is AnalysisStatus {
  return ANALYSIS_STATUSES.some((knownStatus) => knownStatus === status);
}
