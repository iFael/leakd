import type { Check, CheckContext } from "../../check/check";
import type { CheckOutcome } from "../../check/check-outcome";
import { mergeOutcomes } from "../shared/merge-outcomes";
import { describeOpenDatabaseFix } from "./open-database-guides";
import {
  OPEN_DATABASE_CHECK_ID as CHECK_ID,
  OPEN_DATABASE_PROBLEMS as PROBLEMS,
} from "./open-database-problems";
import { checkFirebaseRealtime } from "./providers/firebase-realtime";
import { checkSupabaseTables } from "./providers/supabase-tables";

/** Um módulo por fornecedor de banco. Fornecedor novo entra aqui, sem mexer no resto. */
const DATABASE_PROVIDERS: readonly {
  readonly technologyId: string;
  readonly check: (context: CheckContext) => Promise<CheckOutcome>;
}[] = [
  { technologyId: "supabase", check: checkSupabaseTables },
  { technologyId: "firebase", check: checkFirebaseRealtime },
];

/** Banco aberto: dados que qualquer pessoa lê sem login. Lê no máximo uma linha e não guarda nada. */
export const openDatabaseCheck: Check = {
  id: CHECK_ID,
  title: "Banco de dados fechado para quem não fez login",
  category: "database",
  source: "site",
  references: [
    { source: "owasp-top-10", code: "A01:2021" },
    { source: "lgpd", code: "art. 46" },
  ],
  problems: Object.values(PROBLEMS),
  run: async (context) => {
    const detected = new Set(context.technologies.map((entry) => entry.technology.id));
    const outcomes: CheckOutcome[] = [];
    // Um fornecedor por vez, para não pesar no app.
    for (const provider of DATABASE_PROVIDERS) {
      if (detected.has(provider.technologyId)) outcomes.push(await provider.check(context));
    }
    return mergeOutcomes(outcomes);
  },
  describeFix: describeOpenDatabaseFix,
};
