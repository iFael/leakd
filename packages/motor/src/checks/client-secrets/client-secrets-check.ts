import type { Check, CheckContext } from "../../check/check";
import type { CheckOutcome } from "../../check/check-outcome";
import { failedWith } from "../../check/check-outcome";
import type { Finding } from "../../finding/finding";
import { createFinding } from "../../finding/finding";
import { describeEvidence, maskSecret } from "../../finding/safe-evidence";
import { describeClientSecretsFix } from "./client-secrets-guides";
import {
  CLIENT_SECRETS_CHECK_ID as CHECK_ID,
  CLIENT_SECRETS_PROBLEMS as PROBLEMS,
} from "./client-secrets-problems";
import { findSecrets } from "./find-secrets";

/** Chave secreta no código do site: tudo o que o navegador recebe e não devia. */
export const clientSecretsCheck: Check = {
  id: CHECK_ID,
  title: "Nenhuma chave secreta no código do site",
  category: "secrets",
  source: "site",
  references: [
    { source: "owasp-top-10", code: "A02:2021" },
    { source: "owasp-top-10", code: "A05:2021" },
  ],
  problems: Object.values(PROBLEMS),
  run: (context) => Promise.resolve(checkClientSecrets(context)),
  describeFix: describeClientSecretsFix,
};

function checkClientSecrets(context: CheckContext): CheckOutcome {
  const sources = [
    { location: context.site.url, text: context.site.html },
    ...context.site.scripts.map((script) => ({ location: script.url, text: script.content })),
  ];
  return failedWith(sources.flatMap((source) => findingsIn(source.text, source.location)));
}

/** Um problema por tipo de chave e por arquivo, mostrando só o começo da primeira chave. */
function findingsIn(text: string, location: string): Finding[] {
  const firstOfEachKind = new Map<string, Finding>();
  for (const { format, secret } of findSecrets(text)) {
    if (firstOfEachKind.has(format.kind)) continue;
    const evidence = describeEvidence(`${format.name}, começa com ${maskSecret(secret)}`);
    firstOfEachKind.set(
      format.kind,
      createFinding(CHECK_ID, PROBLEMS[format.kind], { location, evidence }),
    );
  }
  return [...firstOfEachKind.values()];
}
