import { createHash } from "node:crypto";

import type {
  DatabaseCommand,
  DatabaseFunction,
  DatabasePolicy,
  DatabaseSource,
  DatabaseTable,
  StorageBucket,
} from "@leakd/motor";

import type { ConnectorResult } from "../contract/connector";
import { readField, readList, readString } from "../http/api-fields";
import type { PlatformHttp } from "../http/platform-http";
import { DATABASE_RULES_QUERY } from "./database-rules-query";
import { listProjects, PROJECT_REF } from "./list-projects";
import { callSupabase } from "./supabase-api";

/** Os comandos que uma regra de acesso do Postgres pode cobrir, como o motor os conhece. */
const POLICY_COMMANDS: readonly DatabaseCommand[] = ["select", "insert", "update", "delete", "all"];

/** Quem lê o banco: o cliente, o acesso de curta duração e o sinal de parar. */
export interface DatabaseReader {
  readonly http: PlatformHttp;
  readonly accessToken: string;
  readonly signal: AbortSignal;
}

/**
 * As regras do banco de um projeto: tabelas, regras de acesso, funções e pastas de
 * arquivos. Nada do conteúdo das tabelas é pedido nem guardado.
 */
export async function readDatabase(
  reader: DatabaseReader,
  projectRef: string,
): Promise<ConnectorResult<DatabaseSource>> {
  if (!PROJECT_REF.test(projectRef)) return { isSuccess: false, reason: "project-not-found" };
  const path = `/v1/projects/${projectRef}`;
  const [label, rules, buckets] = await Promise.all([
    readProjectLabel(reader, projectRef),
    callSupabase(
      reader.http,
      {
        accessToken: reader.accessToken,
        path: `${path}/database/query/read-only`,
        body: { query: DATABASE_RULES_QUERY },
      },
      reader.signal,
    ),
    callSupabase(
      reader.http,
      { accessToken: reader.accessToken, path: `${path}/storage/buckets` },
      reader.signal,
    ),
  ]);
  if (!label.isSuccess) return label;
  if (!rules.isSuccess) return rules;
  if (!buckets.isSuccess) return buckets;
  const reading = readRules(rules.value);
  if (reading === undefined) return { isSuccess: false, reason: "unexpected-response" };
  return {
    isSuccess: true,
    value: {
      projectLabel: label.value,
      tables: readList(reading, "tables").flatMap(toTable),
      policies: readList(reading, "policies").flatMap(toPolicy),
      functions: readList(reading, "functions").flatMap(toFunction),
      buckets: readList(buckets.value).flatMap(toBucket),
    },
  };
}

/** Uma marca das regras lidas: muda quando alguma delas muda. */
export async function readDatabaseVersion(
  reader: DatabaseReader,
  projectRef: string,
): Promise<ConnectorResult<string>> {
  const read = await readDatabase(reader, projectRef);
  if (!read.isSuccess) return read;
  const digest = createHash("sha256").update(JSON.stringify(read.value)).digest("hex");
  return { isSuccess: true, value: digest.slice(0, 40) };
}

/** O nome do projeto, pela lista dos que a pessoa liberou: projeto fora dela não é lido. */
async function readProjectLabel(
  { http, accessToken, signal }: DatabaseReader,
  projectRef: string,
): Promise<ConnectorResult<string>> {
  const projects = await listProjects(http, accessToken, signal);
  if (!projects.isSuccess) return projects;
  const project = projects.value.find((item) => item.id === projectRef);
  return project === undefined
    ? { isSuccess: false, reason: "project-not-found" }
    : { isSuccess: true, value: project.label };
}

/** A resposta do modo só leitura é uma lista de linhas; a única linha traz tudo. */
function readRules(answer: unknown): unknown {
  const [row] = readList(answer);
  const reading = readField(row, "reading");
  if (typeof reading !== "string") return reading;
  try {
    return JSON.parse(reading) as unknown;
  } catch {
    return undefined;
  }
}

function toTable(row: unknown): DatabaseTable[] {
  const schema = readString(row, "schema");
  const name = readString(row, "name");
  if (schema === undefined || name === undefined) return [];
  return [
    {
      schema,
      name,
      hasRowSecurity: readField(row, "has_row_security") === true,
      isReachableByVisitors: readField(row, "is_reachable") === true,
    },
  ];
}

function toPolicy(row: unknown): DatabasePolicy[] {
  const schema = readString(row, "schema");
  const table = readString(row, "table_name");
  const name = readString(row, "name");
  const command = toCommand(readString(row, "command"));
  if (schema === undefined || table === undefined || name === undefined || command === undefined)
    return [];
  return [
    {
      schema,
      table,
      name,
      command,
      roles: readList(row, "roles").filter((role): role is string => typeof role === "string"),
      usingExpression: readString(row, "using_expression") ?? null,
      checkExpression: readString(row, "check_expression") ?? null,
    },
  ];
}

function toCommand(command: string | undefined): DatabaseCommand | undefined {
  const lower = command?.toLowerCase();
  return POLICY_COMMANDS.find((known) => known === lower);
}

function toFunction(row: unknown): DatabaseFunction[] {
  const schema = readString(row, "schema");
  const name = readString(row, "name");
  if (schema === undefined || name === undefined) return [];
  return [
    {
      schema,
      name,
      runsAsOwner: readField(row, "runs_as_owner") === true,
      isCallableByVisitors: readField(row, "is_callable") === true,
    },
  ];
}

function toBucket(bucket: unknown): StorageBucket[] {
  const name = readString(bucket, "name") ?? readString(bucket, "id");
  if (name === undefined) return [];
  return [{ name, isPublic: readField(bucket, "public") === true }];
}
