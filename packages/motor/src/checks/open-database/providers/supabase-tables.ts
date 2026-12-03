import type { CheckContext } from "../../../check/check";
import type { CheckOutcome } from "../../../check/check-outcome";
import { failedWith, inconclusive } from "../../../check/check-outcome";
import type { Finding } from "../../../finding/finding";
import { createFinding } from "../../../finding/finding";
import { describeEvidence } from "../../../finding/safe-evidence";
import { findTokenRoles } from "../../client-secrets/decode-token-role";
import { toInconclusiveReason } from "../../shared/probe-paths";
import { appTexts, findFirst, readJson } from "../../shared/read-json";
import {
  OPEN_DATABASE_CHECK_ID as CHECK_ID,
  OPEN_DATABASE_PROBLEMS as PROBLEMS,
  PERSONAL_COLUMN,
} from "../open-database-problems";

const PROJECT_URL = /(https:\/\/[a-z0-9]{20}\.supabase\.co)\b/;
const PUBLISHABLE_KEY = /\b(sb_publishable_[A-Za-z0-9_-]{20,200})/;

/** Quantas tabelas são lidas, no máximo, para não pesar no banco. */
export const MAXIMUM_TABLES = 15;

/** Nomes comuns, usados quando o banco não mostra a lista de tabelas. */
const COMMON_TABLES = [
  "profiles",
  "users",
  "usuarios",
  "clientes",
  "customers",
  "orders",
  "pedidos",
];

interface SupabaseAccess {
  readonly baseUrl: string;
  readonly headers: Readonly<Record<string, string>>;
}

/** Supabase: lê no máximo uma linha de cada tabela, sem login, e guarda só os nomes das colunas. */
export async function checkSupabaseTables(context: CheckContext): Promise<CheckOutcome> {
  const access = findAccess(context);
  if (access === undefined) return inconclusive("unexpected-response");
  const tables = await listTables(context, access);
  const findings: Finding[] = [];
  for (const table of tables.slice(0, MAXIMUM_TABLES)) {
    const url = `${access.baseUrl}/rest/v1/${encodeURIComponent(table)}?select=*&limit=1`;
    const answer = await context.web.fetch({ url, headers: access.headers }, context.signal);
    if (!answer.isSuccess) return inconclusive(toInconclusiveReason(answer.reason));
    const columns = readFirstRowColumns(answer.value.status, answer.value.body);
    if (columns !== undefined) findings.push(findingFor(table, columns));
  }
  return failedWith(findings);
}

/** O endereço do projeto e a chave pública que o próprio site usa. */
function findAccess(context: CheckContext): SupabaseAccess | undefined {
  const texts = appTexts(context.site);
  const baseUrl = findFirst(texts, PROJECT_URL);
  const anonymousToken = texts.flatMap(findTokenRoles).find((token) => token.role === "anon");
  const key = anonymousToken?.token ?? findFirst(texts, PUBLISHABLE_KEY);
  if (baseUrl === undefined || key === undefined) return undefined;
  const authorization = key.startsWith("eyJ") ? { authorization: `Bearer ${key}` } : {};
  return { baseUrl, headers: { apikey: key, ...authorization } };
}

/** A lista que o próprio banco publica; sem ela, nomes comuns de tabela. */
async function listTables(
  context: CheckContext,
  access: SupabaseAccess,
): Promise<readonly string[]> {
  const answer = await context.web.fetch(
    { url: `${access.baseUrl}/rest/v1/`, headers: access.headers },
    context.signal,
  );
  if (!answer.isSuccess || answer.value.status !== 200) return COMMON_TABLES;
  const schema = readJson(answer.value.body);
  if (typeof schema !== "object" || schema === null || !("paths" in schema)) return COMMON_TABLES;
  const paths =
    typeof schema.paths === "object" && schema.paths !== null ? Object.keys(schema.paths) : [];
  const tables = paths
    .map((path) => path.replace(/^\//, ""))
    .filter((name) => name !== "" && !name.startsWith("rpc/") && !name.includes("/"));
  return tables.length > 0 ? tables : COMMON_TABLES;
}

/** Os nomes das colunas da primeira linha, só quando a tabela devolveu alguma linha. */
function readFirstRowColumns(status: number, body: string): readonly string[] | undefined {
  if (status !== 200 && status !== 206) return undefined;
  const rows = readJson(body);
  if (!Array.isArray(rows)) return undefined;
  const first: unknown = rows[0];
  return typeof first === "object" && first !== null ? Object.keys(first) : undefined;
}

function findingFor(table: string, columns: readonly string[]): Finding {
  const personal = columns.filter((column) => PERSONAL_COLUMN.test(column)).slice(0, 8);
  if (personal.length === 0)
    return createFinding(CHECK_ID, PROBLEMS.openTable, { location: table });
  const evidence = describeEvidence(`colunas com dados pessoais: ${personal.join(", ")}`);
  return createFinding(CHECK_ID, PROBLEMS.personalTable, { location: table, evidence });
}
