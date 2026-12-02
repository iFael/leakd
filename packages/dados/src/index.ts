export type { Account, AnalysisStatus, MonitoredApp, StoredAnalysis } from "./contract/records";
export { ANALYSIS_STATUSES } from "./contract/records";
export type {
  AccountStore,
  AnalysisStore,
  AppStore,
  NewApp,
  OwnershipRegistry,
} from "./contract/stores";
export { ACCOUNT_ERRORS, MAXIMUM_NAME_LENGTH, createAccountStore } from "./supabase/account-store";
export { createAnalysisStore } from "./supabase/analysis-store";
export { createAppStore } from "./supabase/app-store";
export type { LeakdClient } from "./supabase/leakd-client";
export type { Database } from "./supabase/database.generated";
export type { MotorDatabase, MotorValue } from "./motor-access/motor-database";
export { connectMotorDatabase, isMotorDatabaseUrl } from "./motor-access/motor-database";
export {
  createOwnershipRegistry,
  OWNERSHIP_REGISTRY_ERRORS,
} from "./motor-access/ownership-registry";
