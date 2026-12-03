// Entrada separada (`@leakd/dados/motor`): o acesso do motor abre conexão direta com o
// banco e só pode existir no servidor. Fora da entrada principal, nenhuma tela leva isso
// para o navegador por engano.
export type { AnalysisRecorder, AnalysisRequester, CompletedAnalysis } from "./analysis-recorder";
export { ANALYSIS_RECORDER_ERRORS, createAnalysisRecorder } from "./analysis-recorder";
export type { MotorDatabase, MotorRow, MotorValue } from "./motor-database";
export { connectMotorDatabase, isMotorDatabaseUrl } from "./motor-database";
export { createOwnershipRegistry, OWNERSHIP_REGISTRY_ERRORS } from "./ownership-registry";
export type {
  EventDetails,
  EventLevel,
  EventLog,
  EventLogOptions,
  EventSource,
  SystemEvent,
} from "./event-log";
export { createEventLog } from "./event-log";
export type {
  DueApp,
  MonitorDesk,
  OwnerContact,
  SummaryApp,
  SummaryRecipient,
} from "./monitor-desk";
export { createMonitorDesk, MONITOR_DESK_ERROR, MONITOR_INTERVAL_DAYS } from "./monitor-desk";
export type { ConnectionVault, VaultBinding } from "./connection-vault";
export { createConnectionVault } from "./connection-vault";
export type {
  AppSource,
  AppSourceLink,
  ConnectedPlatform,
  ConnectionDesk,
  NewConnection,
  StoredConnection,
} from "./connection-desk";
export {
  CONNECTED_PLATFORMS,
  CONNECTION_DESK_ERRORS,
  createConnectionDesk,
} from "./connection-desk";
