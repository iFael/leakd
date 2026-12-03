import type { CheckProblem } from "../../finding/finding";

export const DEVELOPMENT_PAGES_CHECK_ID = "development-pages";

export const DEVELOPMENT_PAGES_PROBLEMS = {
  "development-mode": {
    id: "development-mode",
    severity: "high",
    title: "O app está no ar em modo de desenvolvimento",
  },
  "api-docs": {
    id: "api-docs-public",
    severity: "medium",
    title: "A documentação da API abre para qualquer pessoa",
  },
  "graphql-schema": {
    id: "graphql-schema-public",
    severity: "medium",
    title: "A API GraphQL mostra toda a sua estrutura para qualquer pessoa",
  },
  "test-page": {
    id: "test-page",
    severity: "medium",
    title: "Uma página de teste do servidor (phpinfo) abre para qualquer pessoa",
  },
} as const satisfies Record<string, CheckProblem>;
