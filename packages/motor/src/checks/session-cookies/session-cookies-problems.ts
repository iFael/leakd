import type { CheckProblem } from "../../finding/finding";

export const SESSION_COOKIES_CHECK_ID = "session-cookies";

export const SESSION_COOKIES_PROBLEMS = {
  notSecure: {
    id: "session-cookie-not-secure",
    severity: "high",
    title: "O cookie de login pode viajar sem a conexão segura",
  },
  readableByScripts: {
    id: "session-cookie-readable",
    severity: "medium",
    title: "O cookie de login pode ser lido por scripts da página",
  },
  sentToOtherSites: {
    id: "session-cookie-cross-site",
    severity: "low",
    title: "O cookie de login vai junto em pedidos feitos por outros sites",
  },
} as const satisfies Record<string, CheckProblem>;
