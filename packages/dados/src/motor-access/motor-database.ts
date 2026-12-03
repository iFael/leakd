import postgres from "postgres";

/** Valores aceitos nos comandos do motor: sempre enviados à parte, nunca no texto. */
export type MotorValue = string | null;

/** O acesso do motor ao banco, com o usuário próprio e só as permissões que ele precisa. */
export interface MotorDatabase {
  /** Roda um comando e devolve quantas linhas ele mudou. */
  execute(statement: string, values: readonly MotorValue[]): Promise<number>;
  /** Roda um comando que devolve linhas (ex.: "returning id"). */
  queryRows(statement: string, values: readonly MotorValue[]): Promise<readonly MotorRow[]>;
}

/** Uma linha devolvida pelo banco, sempre lida como dado desconhecido e conferida. */
export type MotorRow = Readonly<Record<string, unknown>>;

/** O usuário do banco criado só para o motor. No pooler do Supabase ele leva o código do projeto. */
const MOTOR_USER = /^leakd_motor(?:\.[a-z0-9]{1,64})?$/;

/**
 * Confere se o endereço usa o usuário do motor. Um endereço com o usuário
 * principal do banco daria ao motor poder sobre tudo, então é recusado.
 */
export function isMotorDatabaseUrl(address: string): boolean {
  const url = URL.parse(address);
  if (url === null) return false;
  const isPostgres = url.protocol === "postgres:" || url.protocol === "postgresql:";
  return isPostgres && MOTOR_USER.test(decodeURIComponent(url.username)) && url.password !== "";
}

const CONNECTION_SETTINGS = {
  // O pooler do Supabase no modo de transação não guarda comandos preparados.
  prepare: false,
  // Cada servidor da Vercel usa uma conexão só; o banco limita o motor a 10.
  max: 1,
  idle_timeout: 20,
  connect_timeout: 10,
  ssl: "require",
} as const;

// Falhas de conexão, e não do comando: a conexão caiu, demorou para abrir ou o pooler
// do Supabase recusou na hora (classe 08, banco reiniciando, senha recém-trocada ou erro
// interno do pooler). Os erros do próprio postgres.js vêm com códigos em maiúsculas.
const CONNECTION_FAILURE_CODES = new Set(["57P01", "57P02", "57P03", "28P01", "XX000"]);
const POSTGRES_STATE = /^[0-9A-Z]{5}$/;
const RETRY_DELAY_IN_MS = 300;

/** Diz se o erro foi da conexão com o banco, e não do comando em si. */
export function isConnectionFailure(error: unknown): boolean {
  const code =
    typeof error === "object" && error !== null && "code" in error ? error.code : undefined;
  if (typeof code !== "string") return true;
  if (!POSTGRES_STATE.test(code)) return true;
  return code.startsWith("08") || CONNECTION_FAILURE_CODES.has(code);
}

/**
 * Tenta de novo uma vez quando a conexão falha. Acontece na primeira conexão de um
 * servidor recém-ligado; um erro do comando (ex.: trava de acesso) nunca é repetido.
 */
export async function withOneRetry<T>(
  run: () => Promise<T>,
  wait: (ms: number) => Promise<void> = sleep,
): Promise<T> {
  try {
    return await run();
  } catch (error) {
    if (!isConnectionFailure(error)) throw error;
    await wait(RETRY_DELAY_IN_MS);
    return run();
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function connectMotorDatabase(address: string): MotorDatabase {
  if (!isMotorDatabaseUrl(address)) {
    throw new Error("O endereço do banco do motor precisa usar o usuário leakd_motor.");
  }
  const sql = postgres(address, CONNECTION_SETTINGS);
  return {
    execute: async (statement, values) => {
      // Os valores vão separados do comando: o banco nunca os lê como SQL.
      const answer = await withOneRetry(() => sql.unsafe(statement, [...values]));
      return answer.count;
    },
    queryRows: async (statement, values) => {
      const rows: readonly MotorRow[] = await withOneRetry(() =>
        sql.unsafe(statement, [...values]),
      );
      return rows;
    },
  };
}
