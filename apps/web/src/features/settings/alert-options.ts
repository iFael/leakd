export type AlertId = "newProblemEmail" | "criticalWhatsapp" | "weeklySummary";

export interface AlertSetting {
  readonly id: AlertId;
  readonly label: string;
  readonly hint: string;
}

/** Os avisos que a pessoa vai poder escolher quando a vigilância dos apps existir. */
export const ALERT_SETTINGS: readonly AlertSetting[] = [
  {
    id: "newProblemEmail",
    label: "E-mail quando aparecer um problema novo",
    hint: "Assim que uma atualização abrir uma falha.",
  },
  {
    id: "criticalWhatsapp",
    label: "WhatsApp para problemas graves",
    hint: "Só o que precisa de atenção na hora.",
  },
  {
    id: "weeklySummary",
    label: "Resumo semanal",
    hint: "A nota de cada app, toda segunda-feira.",
  },
];
