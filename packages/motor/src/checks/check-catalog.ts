import type { Check } from "../check/check";
import type { CheckModule } from "../module/check-module";
import { secureConnectionCheck } from "./secure-connection/secure-connection-check";

/** As verificações que servem para qualquer app, na ordem em que aparecem para a pessoa. */
export const GENERAL_CHECKS: readonly Check[] = [secureConnectionCheck];

/** Os módulos por tecnologia, que só rodam quando a tecnologia é encontrada no app. */
export const CHECK_MODULES: readonly CheckModule[] = [];

/** Todas as verificações que o Leakd conhece, sem repetir. */
export function listAllChecks(): readonly Check[] {
  const checks = new Map<string, Check>();
  for (const check of [...GENERAL_CHECKS, ...CHECK_MODULES.flatMap((module) => module.checks)]) {
    checks.set(check.id, check);
  }
  return [...checks.values()];
}
