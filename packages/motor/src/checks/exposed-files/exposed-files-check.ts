import type { Check, CheckContext } from "../../check/check";
import type { CheckOutcome, InconclusiveReason } from "../../check/check-outcome";
import { failedWith, inconclusive } from "../../check/check-outcome";
import type { Finding } from "../../finding/finding";
import { createFinding } from "../../finding/finding";
import { probePath } from "../shared/probe-paths";
import type { ExposedFile } from "./exposed-file-catalog";
import { EXPOSED_FILE_CATALOG } from "./exposed-file-catalog";
import { describeExposedFilesFix } from "./exposed-files-guides";
import {
  EXPOSED_FILES_CHECK_ID as CHECK_ID,
  EXPOSED_FILES_PROBLEMS as PROBLEMS,
} from "./exposed-files-problems";

const LOOKS_LIKE_PAGE = /^\s{0,200}<(?:!doctype|html|head|body)\b/i;

/** Arquivos que não deviam abrir no site, confirmados pelo conteúdo para não dar alarme falso. */
export const exposedFilesCheck: Check = {
  id: CHECK_ID,
  title: "Arquivos internos fora do alcance",
  category: "exposure",
  source: "site",
  references: [
    { source: "owasp-top-10", code: "A05:2021" },
    { source: "lgpd", code: "art. 46" },
  ],
  problems: Object.values(PROBLEMS),
  run: checkExposedFiles,
  describeFix: describeExposedFilesFix,
};

async function checkExposedFiles(context: CheckContext): Promise<CheckOutcome> {
  const findings = new Map<string, Finding>();
  let unknownReason: InconclusiveReason | undefined;
  // Um por vez, para não pesar no app.
  for (const file of EXPOSED_FILE_CATALOG) {
    if (findings.has(file.kind)) continue;
    const probe = await probePath(context, file.path);
    if (probe.status === "unknown") unknownReason ??= probe.reason;
    if (probe.status === "found" && isConfirmed(file, probe.response.body)) {
      const location = new URL(file.path, context.site.url).href;
      findings.set(file.kind, createFinding(CHECK_ID, PROBLEMS[file.kind], { location }));
    }
  }
  if (findings.size === 0 && unknownReason !== undefined) return inconclusive(unknownReason);
  return failedWith([...findings.values()]);
}

/** Confirma pelo conteúdo. Uma página (como a inicial, que alguns sites devolvem para tudo) nunca conta. */
function isConfirmed(file: ExposedFile, body: string): boolean {
  const start = body.slice(0, 65_536);
  return !LOOKS_LIKE_PAGE.test(start) && file.confirmation.test(start);
}
