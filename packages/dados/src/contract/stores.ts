import type { OwnershipMethod, Result } from "@leakd/motor";

import type {
  Account,
  AlertId,
  AnalysisDetails,
  MonitoredApp,
  PlatformConnection,
  StoredAnalysis,
} from "./records";

/**
 * O contrato de acesso aos dados. As telas falam só com ele, nunca direto com o
 * banco, para que trocar de fornecedor não mude nenhuma tela.
 * Todas as operações valem só para a pessoa que entrou: a trava fica no banco.
 */
export interface AccountStore {
  getCurrentAccount(): Promise<Result<Account>>;
  updateDisplayName(displayName: string): Promise<Result<Account>>;
  markWelcomeAsSeen(): Promise<Result<Account>>;
  /** Liga ou desliga um aviso por e-mail. */
  setAlert(alert: AlertId, isOn: boolean): Promise<Result<Account>>;
  /** Apaga o login e tudo que é da pessoa (LGPD). Não tem volta. */
  deleteAccount(): Promise<Result<null>>;
}

export interface NewApp {
  readonly name: string;
  readonly address: string;
}

export interface AppStore {
  listApps(): Promise<Result<readonly MonitoredApp[]>>;
  /** Tipos das fontes ligadas aos apps da pessoa, sem acesso a credenciais. */
  listSourceKinds(): Promise<Result<readonly { readonly appId: string; readonly kind: string }[]>>;
  /** Um app da pessoa. O de outra pessoa aparece como não encontrado. */
  getApp(appId: string): Promise<Result<MonitoredApp>>;
  addApp(app: NewApp): Promise<Result<MonitoredApp>>;
  setMonitoring(appId: string, isMonitored: boolean): Promise<Result<MonitoredApp>>;
  removeApp(appId: string): Promise<Result<null>>;
}

export interface AnalysisStore {
  /** As análises de um app, da mais nova para a mais antiga. */
  listAnalyses(appId: string): Promise<Result<readonly StoredAnalysis[]>>;
  /** A análise mais nova de um app, ou null se ele ainda não foi verificado. */
  getLatestAnalysis(appId: string): Promise<Result<AnalysisDetails | null>>;
  /** Uma análise completa da pessoa. A de outra pessoa aparece como não encontrada (null). */
  getAnalysisDetails(analysisId: string): Promise<Result<AnalysisDetails | null>>;
}

/**
 * A prova de que o app é da pessoa. Só o motor grava, com um acesso próprio ao
 * banco: a pessoa lê a própria prova, mas não consegue criá-la sem ter feito.
 */
export interface OwnershipRegistry {
  recordProof(appId: string, method: OwnershipMethod): Promise<Result<null>>;
  /** O código sumiu do site ou do domínio: a prova deixa de valer. */
  clearProof(appId: string): Promise<Result<null>>;
}

/**
 * As contas de plataforma que a pessoa ligou. Ela só lê: ligar e desligar passa pelo
 * servidor, que confere com a plataforma e cuida do acesso guardado.
 */
export interface ConnectionStore {
  listConnections(): Promise<Result<readonly PlatformConnection[]>>;
}
