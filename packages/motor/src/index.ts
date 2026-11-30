export type { Check, Target } from "./check/check";
export type { Finding, Severity } from "./finding/finding";
export { SEVERITIES } from "./finding/finding";
export type { Result } from "./result/result";
export { fail, succeed } from "./result/result";
export {
  calculateScore,
  MAXIMUM_SCORE,
  MINIMUM_SCORE,
  PENALTY_BY_SEVERITY,
} from "./score/calculate-score";
