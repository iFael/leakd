import type { CheckProblem } from "../../finding/finding";

export const ROW_SECURITY_CHECK_ID = "database-row-security";
export const OPEN_POLICIES_CHECK_ID = "database-open-policies";
export const VISITOR_FUNCTIONS_CHECK_ID = "database-visitor-functions";
export const PUBLIC_BUCKETS_CHECK_ID = "storage-public-buckets";

export const TABLE_WITHOUT_ROW_SECURITY_PROBLEM = {
  id: "table-without-row-security",
  severity: "critical",
  title: "Uma tabela do banco não tem regras de acesso: qualquer pessoa pode ler e mudar os dados",
} as const satisfies CheckProblem;

export const OPEN_POLICY_PROBLEMS = {
  read: {
    id: "policy-open-read",
    severity: "high",
    title:
      "Uma regra de acesso deixa qualquer pessoa, sem login, ler todas as linhas de uma tabela",
  },
  write: {
    id: "policy-open-write",
    severity: "critical",
    title: "Uma regra de acesso deixa qualquer pessoa, sem login, criar, mudar ou apagar dados",
  },
} as const satisfies Record<string, CheckProblem>;

export const VISITOR_FUNCTION_PROBLEM = {
  id: "function-runs-as-owner-open",
  severity: "high",
  title: "Uma função do banco roda com poder total e pode ser chamada por qualquer pessoa",
} as const satisfies CheckProblem;

export const PUBLIC_BUCKET_PROBLEM = {
  id: "storage-bucket-public",
  severity: "low",
  title: "Uma pasta de arquivos do banco está aberta: quem tiver o link baixa os arquivos",
} as const satisfies CheckProblem;

/** No máximo tantos itens por verificação, para o resultado continuar legível. */
export const MAXIMUM_FINDINGS = 25;
