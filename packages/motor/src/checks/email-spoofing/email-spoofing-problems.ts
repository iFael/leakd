import type { CheckProblem } from "../../finding/finding";

export const EMAIL_SPOOFING_CHECK_ID = "email-spoofing";

export const EMAIL_SPOOFING_PROBLEMS = {
  noSpf: {
    id: "no-spf",
    severity: "medium",
    title: "O domínio não diz quais servidores podem enviar e-mail em nome dele",
  },
  spfAllowsAnyone: {
    id: "spf-allows-anyone",
    severity: "high",
    title: "A regra de e-mail do domínio deixa qualquer servidor enviar em nome dele",
  },
  noDmarc: {
    id: "no-dmarc",
    severity: "medium",
    title: "O domínio não pede para recusar e-mails falsos enviados em nome dele",
  },
  dmarcNotEnforced: {
    id: "dmarc-not-enforced",
    severity: "low",
    title: "A proteção contra e-mails falsos do domínio está só em modo de observação",
  },
} as const satisfies Record<string, CheckProblem>;
