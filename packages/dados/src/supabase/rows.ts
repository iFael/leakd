import type { Database } from "./database.generated";

type PublicTables = Database["public"]["Tables"];

export type ProfileRow = PublicTables["profiles"]["Row"];
export type AppRow = PublicTables["apps"]["Row"];
export type AnalysisRow = PublicTables["analyses"]["Row"];
