import type { Check, CheckContext } from "../../check/check";
import type { CheckOutcome } from "../../check/check-outcome";
import { failedWith, inconclusive, notApplicable } from "../../check/check-outcome";
import type { Finding } from "../../finding/finding";
import { createFinding } from "../../finding/finding";
import { describeEvidence } from "../../finding/safe-evidence";
import { findGuide } from "../../guide/fix-guide";
import { probePath } from "../shared/probe-paths";
import { appTexts } from "../shared/read-json";
import { PRIVACY_GUIDES } from "./privacy-guides";
import { DATA_OFFICER, findPrivacyPolicy, POLICY_CONTENT } from "./privacy-policy";
import { PRIVACY_CHECK_ID as CHECK_ID, PRIVACY_PROBLEMS as PROBLEMS } from "./privacy-problems";
import { findTrackers, hasConsentTool } from "./trackers";

/** O básico da LGPD que dá para ver de fora: política, encarregado e rastreadores só com aceite. */
export const privacyCheck: Check = {
  id: CHECK_ID,
  title: "Privacidade e LGPD",
  category: "privacy",
  source: "site",
  references: [
    { source: "lgpd", code: "art. 9º" },
    { source: "lgpd", code: "art. 41" },
    { source: "anpd", code: "Guia orientativo sobre cookies (2022)" },
  ],
  problems: Object.values(PROBLEMS),
  run: async (context) => {
    const { headers, status } = context.site;
    const isHtmlPage = status === 200 && /text\/html/i.test(headers["content-type"] ?? "");
    if (!isHtmlPage) return notApplicable("feature-not-found");
    const policy = await checkPolicy(context);
    const trackers = checkTrackers(context);
    // A política não abriu: os rastreadores achados ainda contam, mas sem eles não dá para passar.
    if ("status" in policy) return trackers.length > 0 ? failedWith(trackers) : policy;
    return failedWith([...policy, ...trackers]);
  },
  describeFix: (finding) => findGuide(PRIVACY_GUIDES, finding),
};

/** Os problemas da política, ou o resultado "não deu para saber" se a página dela não abriu. */
async function checkPolicy(context: CheckContext): Promise<readonly Finding[] | CheckOutcome> {
  const { html, url, scripts } = context.site;
  const place = findPrivacyPolicy(
    html,
    url,
    scripts.map((script) => script.content),
  );
  if (place.status === "missing") return [createFinding(CHECK_ID, PROBLEMS.noPrivacyPolicy)];
  if (place.status === "mentioned") return [];
  const page = await probePath(context, place.path);
  if (page.status === "unknown") return inconclusive(page.reason);
  if (page.status === "absent") return [createFinding(CHECK_ID, PROBLEMS.noPrivacyPolicy)];
  const text = page.response.body;
  // Página sem a palavra "privacidade" é a casca de um app de página única: não dá para ler o texto.
  if (!POLICY_CONTENT.test(text) || DATA_OFFICER.test(text)) return [];
  return [createFinding(CHECK_ID, PROBLEMS.noDataOfficer, { location: place.path })];
}

function checkTrackers(context: CheckContext): readonly Finding[] {
  const texts = [...appTexts(context.site), ...context.site.resourceUrls];
  const trackers = findTrackers(texts);
  if (trackers.length === 0 || hasConsentTool(texts)) return [];
  const evidence = describeEvidence(trackers.join(", "));
  return [createFinding(CHECK_ID, PROBLEMS.trackersWithoutConsent, { evidence })];
}
