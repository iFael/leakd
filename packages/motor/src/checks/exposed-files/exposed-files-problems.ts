import type { CheckProblem } from "../../finding/finding";
import type { ExposedFileKind } from "./exposed-file-catalog";

export const EXPOSED_FILES_CHECK_ID = "exposed-files";

export const EXPOSED_FILES_PROBLEMS = {
  environment: {
    id: "environment-file",
    severity: "critical",
    title: "O arquivo de configuração com as senhas do app (.env) abre para qualquer pessoa",
  },
  git: {
    id: "git-folder",
    severity: "high",
    title: "A pasta .git, com todo o histórico do código, abre para qualquer pessoa",
  },
  "database-backup": {
    id: "database-backup",
    severity: "critical",
    title: "Uma cópia do banco de dados abre para qualquer pessoa",
  },
  "configuration-backup": {
    id: "configuration-backup",
    severity: "critical",
    title: "Uma cópia do arquivo de configuração, com a senha do banco, abre para qualquer pessoa",
  },
  "cloud-credentials": {
    id: "cloud-credentials",
    severity: "critical",
    title: "O arquivo com as chaves de acesso à nuvem abre para qualquer pessoa",
  },
  "package-token": {
    id: "package-token",
    severity: "high",
    title: "O arquivo com a chave de publicação de pacotes (.npmrc) abre para qualquer pessoa",
  },
} as const satisfies Record<ExposedFileKind, CheckProblem>;
