/** Dados de exemplo das Configurações. A conta de verdade chega na Etapa 3. */
export const EXAMPLE_ACCOUNT = {
  name: "Ana Souza",
  email: "ana@exemplo.com",
} as const;

export type AlertId = "newProblemEmail" | "criticalWhatsapp" | "weeklySummary";

export interface AlertSetting {
  readonly id: AlertId;
  readonly label: string;
  readonly hint: string;
  readonly isOnByDefault: boolean;
}

export const ALERT_SETTINGS: readonly AlertSetting[] = [
  {
    id: "newProblemEmail",
    label: "E-mail quando aparecer um problema novo",
    hint: "Assim que uma atualização abrir uma falha.",
    isOnByDefault: true,
  },
  {
    id: "criticalWhatsapp",
    label: "WhatsApp para problemas graves",
    hint: "Só o que precisa de atenção na hora.",
    isOnByDefault: false,
  },
  {
    id: "weeklySummary",
    label: "Resumo semanal",
    hint: "A nota de cada app, toda segunda-feira.",
    isOnByDefault: true,
  },
];

export interface PlatformConnection {
  readonly platform: string;
  readonly detail: string;
}

export const EXAMPLE_CONNECTIONS: readonly PlatformConnection[] = [
  { platform: "GitHub", detail: "minha-conta · 3 projetos" },
  { platform: "Vercel", detail: "agenda-pro" },
];
