import type { Check, CheckContext } from "../../check/check";
import type { CheckOutcome } from "../../check/check-outcome";
import { failedWith, inconclusive, notApplicable } from "../../check/check-outcome";
import type { CheckProblem } from "../../finding/finding";
import { createFinding } from "../../finding/finding";
import { describeEvidence } from "../../finding/safe-evidence";
import type { FixGuide, GuideBook } from "../../guide/fix-guide";
import { askAssistant, findGuide } from "../../guide/fix-guide";
import { mergeOutcomes } from "../shared/merge-outcomes";
import { toInconclusiveReason } from "../shared/probe-paths";
import { appTexts, findFirst } from "../shared/read-json";
import type { StorageProvider } from "./storage-catalog";
import { STORAGE_PROVIDERS } from "./storage-catalog";

const CHECK_ID = "open-storage";

const PROBLEM = {
  id: "open-file-listing",
  severity: "high",
  title: "Qualquer pessoa consegue ver a lista de arquivos guardados pelo app",
} as const satisfies CheckProblem;

const GUIDES: GuideBook = {
  [PROBLEM.id]: (finding): FixGuide => {
    const place = finding.location ?? "a pasta de arquivos do app";
    const provider = finding.evidence ?? "o armazenamento";
    return {
      explanation: `A pasta de arquivos ${place} (${provider}) mostra a lista de tudo o que está guardado para qualquer pessoa, sem login. Fotos, documentos e comprovantes enviados pelas pessoas podem ser encontrados e baixados.`,
      aiInstruction: askAssistant(
        `A pasta de arquivos ${place} (${provider}) do meu app permite listar os arquivos sem login. Bloqueie a listagem pública, deixe a leitura só para quem tem permissão e, se o app precisa mostrar arquivos, use links temporários assinados.`,
      ),
      manualIntroduction:
        "No painel do seu armazenamento, tire a permissão pública de listar (e de ler, se os arquivos não forem públicos de propósito). Exemplo de regra para o Firebase Storage:",
      manualCode:
        "rules_version = '2';\nservice firebase.storage {\n  match /b/{bucket}/o {\n    match /usuarios/{uid}/{arquivo=**} {\n      allow read, write: if request.auth != null && request.auth.uid == uid;\n    }\n  }\n}",
      fixedConfirmation:
        'O endereço da lista de arquivos responde "acesso negado" para quem não fez login.',
    };
  },
};

/** Pastas de arquivos do app que qualquer pessoa lista, com um módulo por fornecedor. */
export const openStorageCheck: Check = {
  id: CHECK_ID,
  title: "Arquivos do app fechados",
  category: "database",
  source: "site",
  references: [
    { source: "owasp-top-10", code: "A01:2021" },
    { source: "lgpd", code: "art. 46" },
  ],
  problems: [PROBLEM],
  run: async (context) => {
    const detected = new Set(context.technologies.map((entry) => entry.technology.id));
    const outcomes: CheckOutcome[] = [];
    // Um fornecedor por vez, para não pesar no app.
    for (const provider of STORAGE_PROVIDERS) {
      if (detected.has(provider.technologyId))
        outcomes.push(await checkProvider(context, provider));
    }
    return mergeOutcomes(outcomes);
  },
  describeFix: (finding) => findGuide(GUIDES, finding),
};

async function checkProvider(
  context: CheckContext,
  provider: StorageProvider,
): Promise<CheckOutcome> {
  const bucket = findFirst(
    [...context.site.resourceUrls, ...appTexts(context.site)],
    provider.bucketPattern,
  );
  if (bucket === undefined) return notApplicable("feature-not-found");
  const answer = await context.web.fetch({ url: provider.listingUrl(bucket) }, context.signal);
  if (!answer.isSuccess) return inconclusive(toInconclusiveReason(answer.reason));
  const isListed =
    answer.value.status === 200 &&
    provider.listingConfirmation.test(answer.value.body.slice(0, 65_536));
  if (!isListed) return failedWith([]);
  const evidence = describeEvidence(provider.name);
  return failedWith([createFinding(CHECK_ID, PROBLEM, { location: bucket, evidence })]);
}
