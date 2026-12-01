import type { Result } from "@leakd/motor";

import type { Account, MonitoredApp, StoredAnalysis } from "./records";

/**
 * O contrato de acesso aos dados. As telas falam só com ele, nunca direto com o
 * banco, para que trocar de fornecedor não mude nenhuma tela.
 * Todas as operações valem só para a pessoa que entrou: a trava fica no banco.
 */
export interface AccountStore {
  getCurrentAccount(): Promise<Result<Account>>;
  updateDisplayName(displayName: string): Promise<Result<Account>>;
  markWelcomeAsSeen(): Promise<Result<Account>>;
  /** Apaga o login e tudo que é da pessoa (LGPD). Não tem volta. */
  deleteAccount(): Promise<Result<null>>;
}

export interface NewApp {
  readonly name: string;
  readonly address: string;
}

export interface AppStore {
  listApps(): Promise<Result<readonly MonitoredApp[]>>;
  addApp(app: NewApp): Promise<Result<MonitoredApp>>;
  setMonitoring(appId: string, isMonitored: boolean): Promise<Result<MonitoredApp>>;
  removeApp(appId: string): Promise<Result<null>>;
}

export interface AnalysisStore {
  /** As análises de um app, da mais nova para a mais antiga. */
  listAnalyses(appId: string): Promise<Result<readonly StoredAnalysis[]>>;
  /** A análise mais nova de um app, ou null se ele ainda não foi verificado. */
  getLatestAnalysis(appId: string): Promise<Result<StoredAnalysis | null>>;
}
