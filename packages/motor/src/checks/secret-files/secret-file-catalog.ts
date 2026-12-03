import type { CodeFile } from "../../inside/inside-sources";

/** O tipo de arquivo secreto, que decide a gravidade e o guia. */
export const SECRET_FILE_KINDS = [
  "env-file",
  "database-dump",
  "private-key-file",
  "service-account",
] as const;

export type SecretFileKind = (typeof SECRET_FILE_KINDS)[number];

/** Arquivos de exemplo, feitos para ir ao repositório sem os valores de verdade. */
const EXAMPLE_ENV = /\.env\.(?:example|sample|template|dist|defaults|schema)$/i;
const ENV_FILE = /(?:^|\/)\.env(?:\.[A-Za-z0-9_-]{1,40})?$/;
const DUMP_EXTENSION = /\.(?:dump|sql\.gz|sqlite3?|db|bak)$/i;
const DUMP_NAME = /(?:^|\/)[^/]*(?:dump|backup|bkp)[^/]*\.sql$/i;
const DUMP_HEADER = /^-- (?:PostgreSQL database dump|MySQL dump|MariaDB dump)/m;
const KEY_CONTAINER = /\.(?:p12|pfx|jks|keystore)$/i;
const KEY_NAME = /(?:^|\/)(?:id_rsa|id_dsa|id_ecdsa|id_ed25519)$/;
const KEY_TEXT_FILE = /\.(?:pem|key)$/i;
const PRIVATE_KEY_TEXT = /-----BEGIN (?:[A-Z]{2,10} )?PRIVATE KEY-----/;
const SERVICE_ACCOUNT_TEXT = /"type"\s*:\s*"service_account"[\s\S]{0,4000}"private_key"/;

/**
 * Diz se um arquivo do repositório guarda segredo só por existir ali: o `.env` com as
 * chaves, uma cópia do banco, uma chave privada ou a credencial de uma conta de serviço.
 * Arquivos de exemplo e de migração do banco ficam de fora, para não dar alarme falso.
 */
export function classifySecretFile(file: CodeFile): SecretFileKind | undefined {
  const { path, text } = file;
  if (ENV_FILE.test(path) && !EXAMPLE_ENV.test(path)) return "env-file";
  if (DUMP_EXTENSION.test(path) || DUMP_NAME.test(path)) return "database-dump";
  if (path.endsWith(".sql") && text !== null && DUMP_HEADER.test(text.slice(0, 2048))) {
    return "database-dump";
  }
  if (KEY_CONTAINER.test(path) || KEY_NAME.test(path)) return "private-key-file";
  if (KEY_TEXT_FILE.test(path) && text !== null && PRIVATE_KEY_TEXT.test(text)) {
    return "private-key-file";
  }
  if (path.endsWith(".json") && text !== null && SERVICE_ACCOUNT_TEXT.test(text)) {
    return "service-account";
  }
  return undefined;
}
