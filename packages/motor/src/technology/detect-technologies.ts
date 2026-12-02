import { TECHNOLOGY_CATALOG } from "./catalog/technology-catalog";
import type { TechnologyFingerprint } from "./fingerprint";
import type { SignalSource } from "./signal";
import { matchesSignal } from "./signal";
import type { SiteSnapshot } from "./site-snapshot";
import type { Technology } from "./technology";

export interface DetectedTechnology {
  readonly technology: Technology;
  /** Onde as pistas apareceram. Vazio quando veio junto de outra tecnologia. */
  readonly foundIn: readonly SignalSource[];
}

/** Reconhece as tecnologias do app a partir do que foi visto nele, na ordem do catálogo. */
export function detectTechnologies(
  snapshot: SiteSnapshot,
  catalog: readonly TechnologyFingerprint[] = TECHNOLOGY_CATALOG,
): readonly DetectedTechnology[] {
  const found = new Map<string, readonly SignalSource[]>();
  for (const fingerprint of catalog) {
    const sources = matchingSources(fingerprint, snapshot);
    if (sources.length > 0) found.set(fingerprint.technology.id, sources);
  }
  for (const fingerprint of catalog) {
    if (!found.has(fingerprint.technology.id)) continue;
    for (const impliedId of fingerprint.implies ?? []) {
      if (!found.has(impliedId)) found.set(impliedId, []);
    }
  }
  return catalog
    .filter((fingerprint) => found.has(fingerprint.technology.id))
    .map((fingerprint) => ({
      technology: fingerprint.technology,
      foundIn: found.get(fingerprint.technology.id) ?? [],
    }));
}

function matchingSources(
  fingerprint: TechnologyFingerprint,
  snapshot: SiteSnapshot,
): readonly SignalSource[] {
  const sources = fingerprint.signals
    .filter((signal) => matchesSignal(signal, snapshot))
    .map((signal) => signal.source);
  return [...new Set(sources)];
}
