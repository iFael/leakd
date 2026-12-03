import type { CheckProblem, Severity } from "../../finding/finding";

export const CODE_LIBRARIES_CHECK_ID = "code-vulnerable-libraries";

/** Um problema por gravidade, a da pior falha conhecida da biblioteca. */
export const CODE_LIBRARIES_PROBLEMS = {
  critical: {
    id: "vulnerable-dependency-critical",
    severity: "critical",
    title: "Uma biblioteca do código tem falha crítica conhecida",
  },
  high: {
    id: "vulnerable-dependency-high",
    severity: "high",
    title: "Uma biblioteca do código tem falha grave conhecida",
  },
  medium: {
    id: "vulnerable-dependency-medium",
    severity: "medium",
    title: "Uma biblioteca do código tem falha conhecida",
  },
  low: {
    id: "vulnerable-dependency-low",
    severity: "low",
    title: "Uma biblioteca do código tem falha leve conhecida",
  },
} as const satisfies Record<Severity, CheckProblem>;
