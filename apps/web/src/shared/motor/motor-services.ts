import "server-only";

import type { OwnershipRegistry } from "@leakd/dados";
import { connectMotorDatabase, createOwnershipRegistry } from "@leakd/dados/motor";
import type { DnsClient, WebClient } from "@leakd/motor";
import { createDnsClient, createWebClient } from "@leakd/sonda";

let registry: OwnershipRegistry | undefined;

/**
 * Onde o motor grava a prova de dono, com o acesso próprio dele ao banco.
 * Devolve undefined quando o endereço não foi configurado (MOTOR_DATABASE_URL).
 */
export function getOwnershipRegistry(): OwnershipRegistry | undefined {
  const address = process.env.MOTOR_DATABASE_URL;
  if (address === undefined || address === "") return undefined;
  registry ??= createOwnershipRegistry(connectMotorDatabase(address));
  return registry;
}

/** Clientes novos a cada conferência: os limites de pedidos valem por conferência. */
export function createInternetClients(): { readonly web: WebClient; readonly dns: DnsClient } {
  return { web: createWebClient(), dns: createDnsClient() };
}
