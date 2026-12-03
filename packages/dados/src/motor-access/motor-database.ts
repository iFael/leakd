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

export function connectMotorDatabase(address: string): MotorDatabase {
  if (!isMotorDatabaseUrl(address)) {
    throw new Error("O endereço do banco do motor precisa usar o usuário leakd_motor.");
  }
  const sql = postgres(address, CONNECTION_SETTINGS);
  return {
    execute: async (statement, values) => {
      // Os valores vão separados do comando: o banco nunca os lê como SQL.
      const answer = await sql.unsafe(statement, [...values]);
      return answer.count;
    },
    queryRows: async (statement, values) => {
      const rows: readonly MotorRow[] = await sql.unsafe(statement, [...values]);
      return rows;
    },
  };
}
