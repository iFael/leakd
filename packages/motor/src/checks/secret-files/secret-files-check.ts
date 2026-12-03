import type { Check, CheckContext } from "../../check/check";
import type { CheckOutcome } from "../../check/check-outcome";
import { failedWith, notApplicable } from "../../check/check-outcome";
import { createFinding } from "../../finding/finding";
import { classifySecretFile } from "./secret-file-catalog";
import { describeSecretFilesFix } from "./secret-files-guides";
import {
  SECRET_FILES_CHECK_ID as CHECK_ID,
  SECRET_FILES_PROBLEMS as PROBLEMS,
} from "./secret-files-problems";

/** Arquivos com segredo guardados no repositório, vistos por dentro, pelo código. */
export const secretFilesCheck: Check = {
  id: CHECK_ID,
  title: "Nenhum arquivo secreto guardado no repositório",
  category: "secrets",
  source: "code",
  references: [
    { source: "owasp-top-10", code: "A02:2021" },
    { source: "owasp-top-10", code: "A05:2021" },
  ],
  problems: Object.values(PROBLEMS),
  run: (context) => Promise.resolve(checkSecretFiles(context)),
  describeFix: describeSecretFilesFix,
};

/** Um repositório com muitos arquivos assim mostra os primeiros; o guia vale para todos. */
const MAXIMUM_FINDINGS = 20;

function checkSecretFiles(context: CheckContext): CheckOutcome {
  const code = context.inside.code;
  if (code === undefined) return notApplicable("platform-not-connected");
  return failedWith(
    code.files
      .flatMap((file) => {
        const kind = classifySecretFile(file);
        return kind === undefined
          ? []
          : [createFinding(CHECK_ID, PROBLEMS[kind], { location: file.path })];
      })
      .slice(0, MAXIMUM_FINDINGS),
  );
}
