import type { CheckProblem } from "../../finding/finding";

export const PRIVACY_CHECK_ID = "privacy";

export const PRIVACY_PROBLEMS = {
  noPrivacyPolicy: {
    id: "no-privacy-policy",
    severity: "medium",
    title: "O app não mostra uma política de privacidade",
  },
  noDataOfficer: {
    id: "no-data-officer",
    severity: "low",
    title: "A política de privacidade não diz quem cuida dos dados pessoais nem como falar com ele",
  },
  trackersWithoutConsent: {
    id: "trackers-without-consent",
    severity: "medium",
    title: "O app liga rastreadores de visitas antes de a pessoa aceitar",
  },
} as const satisfies Record<string, CheckProblem>;
