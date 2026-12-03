import type { AlertId } from "@leakd/dados";

export interface AlertSetting {
  readonly id: AlertId;
  readonly label: string;
  readonly hint: string;
}

/** Os avisos por e-mail que a pessoa escolhe. Valem para os apps com a vigilância ligada. */
export const ALERT_SETTINGS: readonly AlertSetting[] = [
  {
    id: "newProblemEmail",
    label: "E-mail quando aparecer um problema novo",
    hint: "Quando a verificação semanal achar uma falha que não existia antes.",
  },
  {
    id: "weeklySummary",
    label: "Resumo semanal",
    hint: "A nota de cada app vigiado, toda segunda-feira.",
  },
];

export const ALERT_SAVE_ERROR = "Não conseguimos salvar agora. Tente de novo em alguns minutos.";
