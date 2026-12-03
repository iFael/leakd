/** O tipo de arquivo aberto, que decide a gravidade e o guia. */
export type ExposedFileKind =
  | "environment"
  | "git"
  | "database-backup"
  | "configuration-backup"
  | "cloud-credentials"
  | "package-token";

/** Um arquivo que nunca devia abrir no site. */
export interface ExposedFile {
  readonly path: string;
  readonly kind: ExposedFileKind;
  /**
   * O que confirma que é o arquivo de verdade, e não uma página qualquer que o
   * site devolve para todo endereço. Tamanhos limitados: o texto vem do app.
   */
  readonly confirmation: RegExp;
}

const ENVIRONMENT_LINE = /^\s{0,8}(?:export\s{1,4})?[A-Z][A-Z0-9_]{1,80}\s{0,4}=/m;
const SQL_DUMP = /\b(?:CREATE TABLE|INSERT INTO|DROP TABLE IF EXISTS)\b/i;
const PHP_CONFIGURATION = /\b(?:DB_PASSWORD|DB_HOST|define\s{0,4}\(\s{0,4}['"]DB_)/;

/** Os arquivos procurados. Arquivo novo entra aqui, sem mexer na verificação. */
export const EXPOSED_FILE_CATALOG: readonly ExposedFile[] = [
  { path: "/.env", kind: "environment", confirmation: ENVIRONMENT_LINE },
  { path: "/.env.local", kind: "environment", confirmation: ENVIRONMENT_LINE },
  { path: "/.env.production", kind: "environment", confirmation: ENVIRONMENT_LINE },
  { path: "/.git/config", kind: "git", confirmation: /^\s{0,4}\[core\]/m },
  { path: "/.git/HEAD", kind: "git", confirmation: /^ref: refs\/heads\// },
  { path: "/backup.sql", kind: "database-backup", confirmation: SQL_DUMP },
  { path: "/dump.sql", kind: "database-backup", confirmation: SQL_DUMP },
  { path: "/database.sql", kind: "database-backup", confirmation: SQL_DUMP },
  { path: "/wp-config.php.bak", kind: "configuration-backup", confirmation: PHP_CONFIGURATION },
  { path: "/wp-config.php~", kind: "configuration-backup", confirmation: PHP_CONFIGURATION },
  {
    path: "/.aws/credentials",
    kind: "cloud-credentials",
    confirmation: /\baws_secret_access_key\s{0,4}=/,
  },
  { path: "/.npmrc", kind: "package-token", confirmation: /_authToken\s{0,4}=/ },
];
