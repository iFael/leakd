import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "./database.generated";

/** O cliente do Supabase já com os tipos das tabelas do Leakd. */
export type LeakdClient = SupabaseClient<Database>;
