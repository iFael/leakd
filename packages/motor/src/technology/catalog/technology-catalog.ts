import type { TechnologyFingerprint } from "../fingerprint";
import { DATA_SERVICE_FINGERPRINTS } from "./data-services";
import { FRAMEWORK_FINGERPRINTS } from "./frameworks";
import { HOSTING_FINGERPRINTS } from "./hosting";
import { THIRD_PARTY_FINGERPRINTS } from "./third-party-services";

/** Todas as tecnologias que o Leakd sabe reconhecer. */
export const TECHNOLOGY_CATALOG: readonly TechnologyFingerprint[] = [
  ...DATA_SERVICE_FINGERPRINTS,
  ...HOSTING_FINGERPRINTS,
  ...FRAMEWORK_FINGERPRINTS,
  ...THIRD_PARTY_FINGERPRINTS,
];
