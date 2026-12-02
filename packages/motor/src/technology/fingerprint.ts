import type { Signal } from "./signal";
import type { Technology } from "./technology";

/**
 * Como reconhecer uma tecnologia: basta uma das pistas aparecer.
 * O catálogo é só dados; tecnologia nova entra com uma ficha nova, sem mexer na detecção.
 */
export interface TechnologyFingerprint {
  readonly technology: Technology;
  readonly signals: readonly Signal[];
  /** Tecnologias que vêm junto com certeza, como o React por baixo do Next.js. */
  readonly implies?: readonly string[];
}
