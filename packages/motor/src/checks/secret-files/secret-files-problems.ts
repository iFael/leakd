import type { CheckProblem } from "../../finding/finding";
import type { SecretFileKind } from "./secret-file-catalog";

export const SECRET_FILES_CHECK_ID = "repository-secret-files";

export const SECRET_FILES_PROBLEMS = {
  "env-file": {
    id: "env-file-in-repository",
    severity: "critical",
    title: "O arquivo .env, com as chaves do app, está guardado no repositório",
  },
  "database-dump": {
    id: "database-dump-in-repository",
    severity: "critical",
    title: "Uma cópia do banco de dados está guardada no repositório",
  },
  "private-key-file": {
    id: "private-key-file-in-repository",
    severity: "critical",
    title: "Uma chave privada está guardada no repositório",
  },
  "service-account": {
    id: "service-account-in-repository",
    severity: "critical",
    title: "A credencial de uma conta de serviço está guardada no repositório",
  },
} as const satisfies Record<SecretFileKind, CheckProblem>;
