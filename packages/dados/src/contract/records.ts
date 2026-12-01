/** A conta de quem usa o Leakd. */
export interface Account {
  readonly id: string;
  readonly displayName: string;
  /** O e-mail do login. Muda só pelo login, nunca por aqui. */
  readonly email: string;
  readonly hasSeenWelcome: boolean;
}

/** Um app que a pessoa cadastrou para verificar. */
export interface MonitoredApp {
  readonly id: string;
  readonly name: string;
  /** Endereço completo, sempre começando com http:// ou https://. */
  readonly address: string;
  readonly isMonitored: boolean;
  readonly createdAt: Date;
}

export const ANALYSIS_STATUSES = ["scanning", "completed", "unreachable"] as const;

export type AnalysisStatus = (typeof ANALYSIS_STATUSES)[number];

/** Uma análise guardada. A nota só existe quando a análise terminou. */
export interface StoredAnalysis {
  readonly id: string;
  readonly appId: string;
  readonly status: AnalysisStatus;
  readonly score: number | null;
  readonly startedAt: Date;
  readonly finishedAt: Date | null;
}
