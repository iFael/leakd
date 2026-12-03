import type { CheckProblem } from "../../finding/finding";

export const INFORMATION_LEAK_CHECK_ID = "information-leak";

export const INFORMATION_LEAK_PROBLEMS = {
  serverVersion: {
    id: "server-version",
    severity: "low",
    title: "O servidor conta qual programa e versão usa",
  },
  errorDetails: {
    id: "error-details",
    severity: "medium",
    title: "As páginas de erro mostram detalhes internos do app",
  },
} as const satisfies Record<string, CheckProblem>;
