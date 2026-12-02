import type { Check } from "../check/check";
import type { DetectedTechnology } from "../technology/detect-technologies";

/**
 * Um módulo junta as verificações próprias de uma ou mais tecnologias, como as
 * regras de acesso do Supabase. Ele só roda quando uma delas foi encontrada no app.
 */
export interface CheckModule {
  readonly id: string;
  readonly technologyIds: readonly string[];
  readonly checks: readonly Check[];
}

export interface CheckSelection {
  /** Verificações que servem para qualquer app. */
  readonly generalChecks: readonly Check[];
  readonly modules: readonly CheckModule[];
  readonly detected: readonly DetectedTechnology[];
}

/** As verificações que fazem sentido para este app: as gerais e as dos módulos encontrados. */
export function selectChecks(selection: CheckSelection): readonly Check[] {
  const detectedIds = new Set(selection.detected.map((entry) => entry.technology.id));
  const moduleChecks = selection.modules
    .filter((module) => module.technologyIds.some((id) => detectedIds.has(id)))
    .flatMap((module) => module.checks);
  const checks = new Map<string, Check>();
  for (const check of [...selection.generalChecks, ...moduleChecks]) {
    if (!checks.has(check.id)) checks.set(check.id, check);
  }
  return [...checks.values()];
}
