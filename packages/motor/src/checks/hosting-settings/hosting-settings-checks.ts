import type { Check, CheckContext } from "../../check/check";
import type { CheckOutcome } from "../../check/check-outcome";
import { failedWith, notApplicable, passed } from "../../check/check-outcome";
import type { CheckProblem } from "../../finding/finding";
import { createFinding } from "../../finding/finding";
import type { HostingSource } from "../../inside/inside-sources";
import { describeOpenPreviewsFix, describePublicSourceFix } from "./hosting-settings-guides";
import {
  OPEN_PREVIEWS_CHECK_ID,
  OPEN_PREVIEWS_PROBLEM,
  PUBLIC_SOURCE_CHECK_ID,
  PUBLIC_SOURCE_PROBLEM,
} from "./hosting-settings-problems";

interface SettingRule {
  readonly checkId: string;
  readonly problem: CheckProblem;
  readonly isExposed: (hosting: HostingSource) => boolean;
}

/** Confere uma configuração do projeto na hospedagem, lida pelo conector. */
function checkSetting(context: CheckContext, rule: SettingRule): CheckOutcome {
  const hosting = context.inside.hosting;
  if (hosting === undefined) return notApplicable("platform-not-connected");
  if (!rule.isExposed(hosting)) return passed();
  return failedWith([
    createFinding(rule.checkId, rule.problem, { location: hosting.projectLabel }),
  ]);
}

/** O código enviado e os registros de montagem do app abertos a qualquer pessoa. */
export const publicSourceCheck: Check = {
  id: PUBLIC_SOURCE_CHECK_ID,
  title: "Código e registros de montagem fechados na hospedagem",
  category: "exposure",
  source: "hosting",
  references: [{ source: "owasp-top-10", code: "A05:2021" }],
  problems: [PUBLIC_SOURCE_PROBLEM],
  run: (context) =>
    Promise.resolve(
      checkSetting(context, {
        checkId: PUBLIC_SOURCE_CHECK_ID,
        problem: PUBLIC_SOURCE_PROBLEM,
        isExposed: (hosting) => hosting.isSourcePublic,
      }),
    ),
  describeFix: describePublicSourceFix,
};

/** As versões de teste (prévias) do app abertas sem login. */
export const openPreviewsCheck: Check = {
  id: OPEN_PREVIEWS_CHECK_ID,
  title: "Versões de teste protegidas por login",
  category: "exposure",
  source: "hosting",
  references: [
    { source: "owasp-top-10", code: "A01:2021" },
    { source: "owasp-top-10", code: "A05:2021" },
  ],
  problems: [OPEN_PREVIEWS_PROBLEM],
  run: (context) =>
    Promise.resolve(
      checkSetting(context, {
        checkId: OPEN_PREVIEWS_CHECK_ID,
        problem: OPEN_PREVIEWS_PROBLEM,
        isExposed: (hosting) => hosting.arePreviewsPublic,
      }),
    ),
  describeFix: describeOpenPreviewsFix,
};
