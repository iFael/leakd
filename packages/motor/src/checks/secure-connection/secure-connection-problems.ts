import type { CheckProblem } from "../../finding/finding";

export const SECURE_CONNECTION_CHECK_ID = "secure-connection";

/** Os problemas que a verificação de conexão segura sabe apontar. */
export const SECURE_CONNECTION_PROBLEMS = {
  noHttps: {
    id: "no-https",
    severity: "high",
    title: "O site não tem conexão segura (HTTPS)",
  },
  noHttpsRedirect: {
    id: "no-https-redirect",
    severity: "medium",
    title: "O site também abre sem a conexão segura",
  },
  invalidCertificate: {
    id: "invalid-certificate",
    severity: "high",
    title: "O certificado da conexão segura não é confiável",
  },
  certificateExpiring: {
    id: "certificate-expiring",
    severity: "medium",
    title: "O certificado da conexão segura está perto de vencer",
  },
  noHsts: {
    id: "no-hsts",
    severity: "low",
    title: "O navegador não é avisado para usar sempre a conexão segura",
  },
  shortHsts: {
    id: "short-hsts",
    severity: "low",
    title: "O aviso para usar sempre a conexão segura dura pouco",
  },
} as const satisfies Record<string, CheckProblem>;
