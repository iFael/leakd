import type { Check, CheckContext } from "../../check/check";
import type { CheckOutcome } from "../../check/check-outcome";
import { failedWith, notApplicable } from "../../check/check-outcome";
import type { CheckProblem, Finding } from "../../finding/finding";
import { createFinding } from "../../finding/finding";
import { describeBrowserProtectionFix } from "./browser-protection-guides";
import {
  BROWSER_PROTECTION_CHECK_ID,
  BROWSER_PROTECTION_PROBLEMS as PROBLEMS,
} from "./browser-protection-problems";

const FRAME_ANCESTORS = /(?:^|;)\s{0,8}frame-ancestors\s/i;
const FRAME_OPTIONS = /^\s{0,8}(?:deny|sameorigin)\s{0,8}$/i;
const WEAK_REFERRER = /\b(?:unsafe-url|no-referrer-when-downgrade)\b/i;

/** As proteções que o site pede ao navegador, lidas nos cabeçalhos da página inicial. */
export const browserProtectionCheck: Check = {
  id: BROWSER_PROTECTION_CHECK_ID,
  title: "Proteções do navegador",
  category: "browser-protection",
  source: "site",
  references: [
    { source: "owasp-top-10", code: "A05:2021" },
    { source: "owasp-secure-headers", code: "Content-Security-Policy" },
    { source: "owasp-secure-headers", code: "X-Frame-Options" },
  ],
  problems: Object.values(PROBLEMS),
  run: (context) => Promise.resolve(checkBrowserProtection(context)),
  describeFix: describeBrowserProtectionFix,
};

function checkBrowserProtection(context: CheckContext): CheckOutcome {
  const { headers, status, url } = context.site;
  const isHtmlPage = status === 200 && /text\/html/i.test(headers["content-type"] ?? "");
  if (!isHtmlPage) return notApplicable("feature-not-found");
  const location = new URL(url).origin;
  const finding = (problem: CheckProblem): Finding =>
    createFinding(BROWSER_PROTECTION_CHECK_ID, problem, { location });
  const policy = headers["content-security-policy"];
  const hasFrameProtection =
    FRAME_ANCESTORS.test(policy ?? "") || FRAME_OPTIONS.test(headers["x-frame-options"] ?? "");
  return failedWith([
    ...(hasFrameProtection ? [] : [finding(PROBLEMS.noFrameProtection)]),
    ...(policy === undefined ? [finding(PROBLEMS.noContentSecurityPolicy)] : []),
    ...(/nosniff/i.test(headers["x-content-type-options"] ?? "")
      ? []
      : [finding(PROBLEMS.noContentTypeProtection)]),
    ...(WEAK_REFERRER.test(headers["referrer-policy"] ?? "")
      ? [finding(PROBLEMS.weakReferrerPolicy)]
      : []),
  ]);
}
