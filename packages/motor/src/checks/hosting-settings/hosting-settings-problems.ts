import type { CheckProblem } from "../../finding/finding";

export const PUBLIC_SOURCE_CHECK_ID = "hosting-public-source";
export const OPEN_PREVIEWS_CHECK_ID = "hosting-open-previews";

export const PUBLIC_SOURCE_PROBLEM = {
  id: "hosting-source-public",
  severity: "high",
  title: "Qualquer pessoa consegue ver o código e os registros de montagem do app na hospedagem",
} as const satisfies CheckProblem;

export const OPEN_PREVIEWS_PROBLEM = {
  id: "hosting-previews-open",
  severity: "medium",
  title: "As versões de teste do app abrem para qualquer pessoa, sem login",
} as const satisfies CheckProblem;
