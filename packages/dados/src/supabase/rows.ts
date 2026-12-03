import type { Database } from "./database.generated";

type PublicTables = Database["public"]["Tables"];

/** A conta como o site lê. A data do último resumo semanal é só do vigia. */
export type ProfileRow = Omit<PublicTables["profiles"]["Row"], "weekly_summary_sent_on">;
export type AppRow = PublicTables["apps"]["Row"];
/** A análise como o site lê. Quem pediu a análise só importa para o vigia. */
export type AnalysisRow = Omit<PublicTables["analyses"]["Row"], "requested_by">;
