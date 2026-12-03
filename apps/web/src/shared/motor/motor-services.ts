import "server-only";

import type { OwnershipRegistry } from "@leakd/dados";
import type { AnalysisRecorder, MotorDatabase } from "@leakd/dados/motor";
import {
  connectMotorDatabase,
  createAnalysisRecorder,
  createOwnershipRegistry,
} from "@leakd/dados/motor";
import type { DnsClient, WebClient } from "@leakd/motor";
import { createDnsClient, createWebClient } from "@leakd/sonda";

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

/** Clientes novos a cada conferência: os limites de pedidos valem por conferência. */
export function createInternetClients(): { readonly web: WebClient; readonly dns: DnsClient } {
  return { web: createWebClient(), dns: createDnsClient() };
}
