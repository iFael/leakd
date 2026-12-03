import type { CheckProblem } from "../../finding/finding";

export const BROWSER_PROTECTION_CHECK_ID = "browser-protection";

export const BROWSER_PROTECTION_PROBLEMS = {
  noFrameProtection: {
    id: "no-frame-protection",
    severity: "medium",
    title: "O site pode ser aberto escondido dentro de outro site",
  },
  noContentSecurityPolicy: {
    id: "no-content-security-policy",
    severity: "low",
    title: "O site não limita de onde podem vir os scripts que ele roda",
  },
  noContentTypeProtection: {
    id: "no-content-type-protection",
    severity: "low",
    title: "O navegador pode tratar arquivos do site como se fossem outra coisa",
  },
  weakReferrerPolicy: {
    id: "weak-referrer-policy",
    severity: "low",
    title: "O endereço completo das páginas vaza para outros sites",
  },
} as const satisfies Record<string, CheckProblem>;
