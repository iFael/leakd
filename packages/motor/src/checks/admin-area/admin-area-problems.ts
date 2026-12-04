import type { CheckProblem } from "../../finding/finding";

export const ADMIN_AREA_CHECK_ID = "admin-area-open";

export const ADMIN_AREA_PROBLEM = {
  id: "admin-area-open",
  severity: "critical",
  title: "A área de administração do app abre para qualquer pessoa, sem login",
} as const satisfies CheckProblem;

/** Um endereço que nenhum app tem: mostra como o app responde a uma página que não existe. */
export const MISSING_ADMIN_PAGE_PATH = "/leakd-pagina-que-nao-existe";
