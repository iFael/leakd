import type { CheckProblem } from "../../finding/finding";

export const OPEN_DATABASE_CHECK_ID = "open-database";

export const OPEN_DATABASE_PROBLEMS = {
  personalTable: {
    id: "open-table-personal-data",
    severity: "critical",
    title: "Qualquer pessoa consegue ler dados pessoais guardados no seu banco",
  },
  openTable: {
    id: "open-table",
    severity: "medium",
    title: "Uma tabela do banco pode ser lida por qualquer pessoa, sem login",
  },
  openRealtimeDatabase: {
    id: "open-realtime-database",
    severity: "critical",
    title: "O banco do Firebase pode ser lido por qualquer pessoa, sem login",
  },
} as const satisfies Record<string, CheckProblem>;

/** Nomes de coluna que costumam guardar dado pessoal (LGPD, art. 5º). */
export const PERSONAL_COLUMN =
  /e-?mail|cpf|cnpj|\brg\b|phone|telefone|celular|whats|endereco|address|cep\b|birth|nascimento|password|senha|document/i;
