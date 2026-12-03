import "server-only";

import type { OwnershipRegistry } from "@leakd/dados";
import type { AnalysisRecorder, ConnectionDesk, EventLog, MotorDatabase } from "@leakd/dados/motor";
import {
  connectMotorDatabase,
  createAnalysisRecorder,
  createConnectionDesk,
  createConnectionVault,
  createEventLog,
  createOwnershipRegistry,
} from "@leakd/dados/motor";

let database: MotorDatabase | undefined;

/**
 * O acesso próprio do motor ao banco, uma conexão por servidor. Fica vazio
 * quando o endereço não foi configurado (MOTOR_DATABASE_URL).
 */
function getMotorDatabase(): MotorDatabase | undefined {
  const address = process.env.MOTOR_DATABASE_URL;
  if (address === undefined || address === "") return undefined;
  database ??= connectMotorDatabase(address);
  return database;
}

/** Onde o motor grava a prova de dono. */
export function getOwnershipRegistry(): OwnershipRegistry | undefined {
  const motorDatabase = getMotorDatabase();
  return motorDatabase && createOwnershipRegistry(motorDatabase);
}

/** Onde o motor grava o começo e o resultado das análises. */
export function getAnalysisRecorder(): AnalysisRecorder | undefined {
  const motorDatabase = getMotorDatabase();
  return motorDatabase && createAnalysisRecorder(motorDatabase);
}

/**
 * As contas ligadas e de onde cada app é lido. Fica vazio sem o banco do motor ou sem
 * a chave do cofre (CONNECTOR_VAULT_KEY): sem cofre, nenhum acesso é guardado nem lido.
 */
export function getConnectionDesk(): ConnectionDesk | undefined {
  const motorDatabase = getMotorDatabase();
  const vaultKey = process.env.CONNECTOR_VAULT_KEY;
  if (motorDatabase === undefined || vaultKey === undefined || vaultKey === "") return undefined;
  return createConnectionDesk(motorDatabase, createConnectionVault(vaultKey));
}

/**
 * Os registros do sistema do site. Cada evento vai para o banco (guardado 30 dias)
 * e também sai numa linha JSON nos registros da Vercel.
 */
export function getEventLog(): EventLog {
  return createEventLog({
    source: "web",
    database: getMotorDatabase(),
    echo: (line) => {
      process.stdout.write(`${line}\n`);
    },
  });
}
