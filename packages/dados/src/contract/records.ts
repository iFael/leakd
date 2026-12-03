import type { OwnershipMethod, Severity } from "@leakd/motor";

/** A conta de quem usa o Leakd. */
export interface Account {
  readonly id: string;
  readonly displayName: string;
  /** O e-mail do login. Muda só pelo login, nunca por aqui. */
  readonly email: string;
  readonly hasSeenWelcome: boolean;
  readonly alerts: AlertChoices;
}

/** Os avisos que a pessoa escolheu receber. */
export interface AlertChoices {
  /** E-mail quando o vigia acha um problema novo. */
  readonly newProblemEmail: boolean;
  /** E-mail toda segunda-feira com a nota de cada app vigiado. */
  readonly weeklySummary: boolean;
}

export type AlertId = keyof AlertChoices;

/** Um app que a pessoa cadastrou para verificar. */
export interface MonitoredApp {
  readonly id: string;
  readonly name: string;
  /** Endereço completo, sempre começando com http:// ou https://. */
  readonly address: string;
  readonly isMonitored: boolean;
  readonly createdAt: Date;
  readonly ownership: OwnershipProof;
}

/** A prova de que o app é da pessoa. Só o motor confirma; a pessoa só lê. */
export interface OwnershipProof {
  /** O código único do app, que a pessoa coloca no site ou no domínio. */
  readonly token: string;
  /** Por onde a prova foi achada. Vazio enquanto o app não foi provado. */
  readonly method: OwnershipMethod | null;
  readonly verifiedAt: Date | null;
}

export const ANALYSIS_STATUSES = ["scanning", "completed", "unreachable"] as const;

export type AnalysisStatus = (typeof ANALYSIS_STATUSES)[number];

/**
 * Depois deste tempo "rodando", a análise é dada como presa (o servidor caiu no
 * meio): a tela mostra "não deu para terminar" e a próxima análise a fecha no banco.
 */
export const STALE_ANALYSIS_MINUTES = 10;

/** Uma análise guardada. A nota só existe quando a análise terminou. */
export interface StoredAnalysis {
  readonly id: string;
  readonly appId: string;
  readonly status: AnalysisStatus;
  readonly score: number | null;
  readonly startedAt: Date;
  readonly finishedAt: Date | null;
}

/** Um problema guardado. A pista já vem filtrada pelo motor: nunca é o segredo inteiro. */
export interface StoredFinding {
  readonly checkId: string;
  readonly problemId: string;
  readonly severity: Severity;
  readonly title: string;
  readonly location?: string;
  readonly evidence?: string;
}

/** O que uma verificação concluiu: passou, problema, não se aplica ou não deu para saber. */
export interface StoredCheckReport {
  readonly checkId: string;
  readonly status: "passed" | "failed" | "not-applicable" | "inconclusive";
  readonly reason?: string;
}

/** Uma análise com tudo o que a tela do resultado mostra. */
export interface AnalysisDetails extends StoredAnalysis {
  readonly findings: readonly StoredFinding[];
  readonly reports: readonly StoredCheckReport[];
  /** Por que o app não abriu. Só existe quando a análise não conseguiu abrir o app. */
  readonly unreachableReason: string | null;
}

/** As plataformas que a pessoa pode ligar ao Leakd. */
export const CONNECTED_PLATFORMS = ["github", "vercel", "supabase"] as const;

export type ConnectedPlatform = (typeof CONNECTED_PLATFORMS)[number];

/** Uma conta de plataforma ligada, como a pessoa vê. O acesso guardado nunca vem junto. */
export interface PlatformConnection {
  readonly id: string;
  readonly platform: ConnectedPlatform;
  /** O nome que a pessoa reconhece na plataforma, como "iFael". */
  readonly accountLabel: string;
  readonly connectedAt: Date;
}
