import type { Check } from "../check/check";
import type { CheckModule } from "../module/check-module";
import { adminAreaCheck } from "./admin-area/admin-area-check";
import { abandonedSubdomainCheck } from "./abandoned-subdomain/abandoned-subdomain-check";
import { browserProtectionCheck } from "./browser-protection/browser-protection-check";
import { clientSecretsCheck } from "./client-secrets/client-secrets-check";
import { codeLibrariesCheck } from "./code-libraries/code-libraries-check";
import { codeSecretsCheck } from "./code-secrets/code-secrets-check";
import { crossSiteAccessCheck } from "./cross-site-access/cross-site-access-check";
import {
  openPoliciesCheck,
  publicBucketsCheck,
  rowSecurityCheck,
  visitorFunctionsCheck,
} from "./database-rules/database-rules-checks";
import { developmentPagesCheck } from "./development-pages/development-pages-check";
import { emailSpoofingCheck } from "./email-spoofing/email-spoofing-check";
import { exposedFilesCheck } from "./exposed-files/exposed-files-check";
import { openPreviewsCheck, publicSourceCheck } from "./hosting-settings/hosting-settings-checks";
import { informationLeakCheck } from "./information-leak/information-leak-check";
import { openDatabaseCheck } from "./open-database/open-database-check";
import { openStorageCheck } from "./open-storage/open-storage-check";
import { personalDataApiCheck } from "./personal-data-api/personal-data-api-check";
import { privacyCheck } from "./privacy/privacy-check";
import { scriptIntegrityCheck } from "./script-integrity/script-integrity-check";
import { secretFilesCheck } from "./secret-files/secret-files-check";
import { secureConnectionCheck } from "./secure-connection/secure-connection-check";
import { sessionCookiesCheck } from "./session-cookies/session-cookies-check";
import { sourceMapsCheck } from "./source-maps/source-maps-check";
import { vulnerableLibrariesCheck } from "./vulnerable-libraries/vulnerable-libraries-check";

/** As verificações que servem para qualquer app, na ordem em que aparecem para a pessoa. */
export const GENERAL_CHECKS: readonly Check[] = [
  secureConnectionCheck,
  clientSecretsCheck,
  codeSecretsCheck,
  secretFilesCheck,
  sourceMapsCheck,
  scriptIntegrityCheck,
  vulnerableLibrariesCheck,
  codeLibrariesCheck,
  exposedFilesCheck,
  developmentPagesCheck,
  publicSourceCheck,
  openPreviewsCheck,
  adminAreaCheck,
  openDatabaseCheck,
  openStorageCheck,
  rowSecurityCheck,
  openPoliciesCheck,
  visitorFunctionsCheck,
  publicBucketsCheck,
  personalDataApiCheck,
  browserProtectionCheck,
  sessionCookiesCheck,
  crossSiteAccessCheck,
  informationLeakCheck,
  emailSpoofingCheck,
  abandonedSubdomainCheck,
  privacyCheck,
];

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
