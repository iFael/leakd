import type { Check, CheckContext } from "../../check/check";
import type { CheckOutcome, InconclusiveReason } from "../../check/check-outcome";
import { failedWith, inconclusive, notApplicable } from "../../check/check-outcome";
import type { Finding } from "../../finding/finding";
import { createFinding } from "../../finding/finding";
import type { Result } from "../../result/result";
import { toInconclusiveReason } from "../shared/probe-paths";
import { describeAdminAreaFix } from "./admin-area-guides";
import {
  ADMIN_AREA_CHECK_ID as CHECK_ID,
  ADMIN_AREA_PROBLEM as PROBLEM,
  MISSING_ADMIN_PAGE_PATH,
} from "./admin-area-problems";
import { findAdminRoutes } from "./find-admin-routes";
import type { PageReferences } from "./judge-admin-page";
import { isDifferentFromReferences, looksOpen } from "./judge-admin-page";

/** A área de administração que o código declara, aberta num navegador sem login. */
export const adminAreaCheck: Check = {
  id: CHECK_ID,
  title: "Área de administração fechada para quem não fez login",
  category: "exposure",
  source: "code",
  references: [
    { source: "owasp-top-10", code: "A01:2021" },
    { source: "lgpd", code: "art. 46" },
  ],
  problems: [PROBLEM],
  run: checkAdminArea,
  describeFix: describeAdminAreaFix,
};

async function checkAdminArea(context: CheckContext): Promise<CheckOutcome> {
  const code = context.inside.code;
  if (code === undefined) return notApplicable("platform-not-connected");
  const routes = findAdminRoutes(code.files);
  if (routes.length === 0) return notApplicable("feature-not-found");
  const references = lazyReferences(context);
  const findings: Finding[] = [];
  let unknown: InconclusiveReason | undefined;
  // Uma rota por vez, para não pesar no app.
  for (const route of routes) {
    const url = new URL(route, context.site.url).href;
    const page = await context.browser.open(url, context.signal);
    if (!page.isSuccess) unknown ??= reasonOf(page.reason);
    else if (looksOpen(page.value, route)) {
      const compared = await references();
      if (!compared.isSuccess) unknown ??= reasonOf(compared.reason);
      else if (isDifferentFromReferences(page.value, compared.value)) {
        findings.push(createFinding(CHECK_ID, PROBLEM, { location: url }));
      }
    }
  }
  if (findings.length === 0 && unknown !== undefined) return inconclusive(unknown);
  return failedWith(findings);
}

/**
 * As páginas de referência só são abertas se alguma rota parecer aberta, e uma vez só:
 * na maioria dos apps a área de administração pede login e a comparação nem é necessária.
 */
function lazyReferences(context: CheckContext): () => Promise<Result<PageReferences>> {
  let reading: Promise<Result<PageReferences>> | undefined;
  return () => (reading ??= readReferences(context));
}

/** Como o app mostra a página inicial e uma página que não existe, para comparar. */
async function readReferences(context: CheckContext): Promise<Result<PageReferences>> {
  const missingUrl = new URL(MISSING_ADMIN_PAGE_PATH, context.site.url).href;
  const [home, missing] = await Promise.all([
    context.browser.open(context.site.url, context.signal),
    context.browser.open(missingUrl, context.signal),
  ]);
  if (!home.isSuccess) return home;
  if (!missing.isSuccess) return missing;
  return {
    isSuccess: true,
    value: { homeText: home.value.text, missingPageText: missing.value.text },
  };
}

function reasonOf(failure: string): InconclusiveReason {
  return failure === "unavailable" ? "unexpected-error" : toInconclusiveReason(failure);
}
