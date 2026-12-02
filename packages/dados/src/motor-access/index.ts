// Entrada separada (`@leakd/dados/motor`): o acesso do motor abre conexão direta com o
// banco e só pode existir no servidor. Fora da entrada principal, nenhuma tela leva isso
// para o navegador por engano.
export type { MotorDatabase, MotorValue } from "./motor-database";
export { connectMotorDatabase, isMotorDatabaseUrl } from "./motor-database";
export { createOwnershipRegistry, OWNERSHIP_REGISTRY_ERRORS } from "./ownership-registry";
