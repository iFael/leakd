import type { Check, CheckContext } from "../../check/check";
import type { CheckOutcome } from "../../check/check-outcome";
import { failedWith, notApplicable } from "../../check/check-outcome";
import type { Finding } from "../../finding/finding";
import { createFinding } from "../../finding/finding";
import { describeEvidence, maskSecret } from "../../finding/safe-evidence";
import type { CodeSource } from "../../inside/inside-sources";
import { findSecrets } from "../client-secrets/find-secrets";
import { classifySecretFile } from "../secret-files/secret-file-catalog";
import { describeCodeSecretsFix } from "./code-secrets-guides";
import {
  CODE_SECRETS_CHECK_ID as CHECK_ID,
  CODE_SECRETS_PROBLEMS as PROBLEMS,
} from "./code-secrets-problems";

/** Um repositório com muitas chaves mostra as primeiras; o guia vale para todas. */
const MAXIMUM_FINDINGS = 20;

/** Chaves escritas no código do repositório e nas mudanças recentes, mesmo as que não vão ao site. */
export const codeSecretsCheck: Check = {
  id: CHECK_ID,
  title: "Nenhuma chave secreta escrita no código",
  category: "secrets",
  source: "code",
  references: [
    { source: "owasp-top-10", code: "A02:2021" },
    { source: "owasp-top-10", code: "A07:2021" },
  ],
  problems: Object.values(PROBLEMS),
  run: (context) => Promise.resolve(checkCodeSecrets(context)),
  describeFix: describeCodeSecretsFix,
};

interface CodeText {
  readonly location: string;
  readonly text: string;
}

function checkCodeSecrets(context: CheckContext): CheckOutcome {
  const code = context.inside.code;
  if (code === undefined) return notApplicable("platform-not-connected");
  const seen = new Set<string>();
  const findings = readableTexts(code).flatMap((source) => findingsIn(source, seen));
  return failedWith(findings.slice(0, MAXIMUM_FINDINGS));
}

/**
 * O código atual e as linhas novas das mudanças recentes. Os arquivos secretos inteiros
 * (como o .env) ficam com a outra verificação, para o mesmo problema não sair duas vezes.
 */
function readableTexts(code: CodeSource): CodeText[] {
  const files = code.files.flatMap((file) =>
    file.text === null || classifySecretFile(file) !== undefined
      ? []
      : [{ location: file.path, text: file.text }],
  );
  const changes = code.recentChanges
    .filter((change) => classifySecretFile({ path: change.path, text: null }) === undefined)
    .map((change) => ({
      location: `${change.path} (mudança ${change.changeId})`,
      text: change.addedLines.join("\n"),
    }));
  return [...files, ...changes];
}

/** Um problema por chave diferente: a mesma chave no código e no histórico sai uma vez só. */
function findingsIn(source: CodeText, seen: Set<string>): Finding[] {
  const findings: Finding[] = [];
  for (const { format, secret } of findSecrets(source.text)) {
    if (seen.has(secret)) continue;
    seen.add(secret);
    const evidence = describeEvidence(`${format.name}, começa com ${maskSecret(secret)}`);
    findings.push(
      createFinding(CHECK_ID, PROBLEMS[format.kind], { location: source.location, evidence }),
    );
  }
  return findings;
}
