import type { Check, CheckContext } from "../../check/check";
import type { CheckOutcome, InconclusiveReason } from "../../check/check-outcome";
import { failedWith, inconclusive } from "../../check/check-outcome";
import type { Finding } from "../../finding/finding";
import { createFinding } from "../../finding/finding";
import { probePath } from "../shared/probe-paths";
import {
  DEBUG_PAGE_SIGNS,
  DEVELOPMENT_PAGE_CATALOG,
  DEVELOPMENT_SERVER_SIGNS,
  MISSING_PAGE_PATH,
} from "./development-page-catalog";
import { describeDevelopmentPagesFix } from "./development-pages-guides";
import {
  DEVELOPMENT_PAGES_CHECK_ID as CHECK_ID,
  DEVELOPMENT_PAGES_PROBLEMS as PROBLEMS,
} from "./development-pages-problems";

/** Modo de desenvolvimento, documentação da API, estrutura do GraphQL e páginas de teste abertas. */
export const developmentPagesCheck: Check = {
  id: CHECK_ID,
  title: "Nada de desenvolvimento no ar",
  category: "exposure",
  source: "site",
  references: [{ source: "owasp-top-10", code: "A05:2021" }],
  problems: Object.values(PROBLEMS),
  run: checkDevelopmentPages,
  describeFix: describeDevelopmentPagesFix,
};

async function checkDevelopmentPages(context: CheckContext): Promise<CheckOutcome> {
  const findings: Finding[] = [];
  const mode = await findDevelopmentMode(context);
  if (mode !== undefined) findings.push(mode);
  const pages = await findDevelopmentPages(context);
  findings.push(...pages.findings);
  if (findings.length === 0 && pages.unknownReason !== undefined) {
    return inconclusive(pages.unknownReason);
  }
  return failedWith(findings);
}

/** O modo de desenvolvimento aparece na página inicial ou na página de erro. */
async function findDevelopmentMode(context: CheckContext): Promise<Finding | undefined> {
  const problem = PROBLEMS["development-mode"];
  const page = context.site.url;
  if (DEVELOPMENT_SERVER_SIGNS.some((sign) => sign.test(context.site.html))) {
    return createFinding(CHECK_ID, problem, { location: page });
  }
  const missing = new URL(MISSING_PAGE_PATH, page).href;
  const answer = await context.web.fetch({ url: missing }, context.signal);
  if (!answer.isSuccess) return undefined;
  const body = answer.value.body.slice(0, 200_000);
  const isDebugPage = DEBUG_PAGE_SIGNS.some((sign) => sign.test(body));
  return isDebugPage ? createFinding(CHECK_ID, problem, { location: missing }) : undefined;
}

async function findDevelopmentPages(context: CheckContext): Promise<{
  readonly findings: readonly Finding[];
  readonly unknownReason: InconclusiveReason | undefined;
}> {
  const found = new Map<string, Finding>();
  let unknownReason: InconclusiveReason | undefined;
  // Um por vez, para não pesar no app.
  for (const page of DEVELOPMENT_PAGE_CATALOG) {
    if (found.has(page.kind)) continue;
    const probe = await probePath(context, page.path);
    if (probe.status === "unknown") unknownReason ??= probe.reason;
    if (probe.status === "found" && page.confirmation.test(probe.response.body.slice(0, 65_536))) {
      const location = new URL(page.path, context.site.url).href;
      found.set(page.kind, createFinding(CHECK_ID, PROBLEMS[page.kind], { location }));
    }
  }
  return { findings: [...found.values()], unknownReason };
}
