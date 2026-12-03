import type { Check, CheckContext } from "../../check/check";
import type { CheckOutcome } from "../../check/check-outcome";
import { failedWith, inconclusive, notApplicable } from "../../check/check-outcome";
import type { CheckProblem, Finding } from "../../finding/finding";
import { createFinding } from "../../finding/finding";
import { describeEvidence } from "../../finding/safe-evidence";
import type { FixGuide, GuideBook } from "../../guide/fix-guide";
import { askAssistant, findGuide } from "../../guide/fix-guide";
import { probePath } from "../shared/probe-paths";
import { findApiPaths } from "./api-paths";
import { findPersonalFields } from "./personal-fields";

const CHECK_ID = "personal-data-api";

const PROBLEM = {
  id: "personal-data-api",
  severity: "high",
  title: "Um endereço do app entrega dados pessoais de várias pessoas sem pedir login",
} as const satisfies CheckProblem;

const GUIDES: GuideBook = {
  [PROBLEM.id]: (finding): FixGuide => {
    const path = finding.location ?? "um endereço da API";
    return {
      explanation: `O endereço ${path} devolve dados pessoais de várias pessoas (${finding.evidence ?? "dados pessoais"}) para qualquer um, sem login. Pela LGPD, o app precisa proteger esses dados.`,
      aiInstruction: askAssistant(
        `O endereço ${path} da API do meu app devolve dados pessoais de várias pessoas sem pedir login. Exija login nesse endereço, devolva só os dados da própria pessoa logada e só os campos que a tela realmente usa.`,
      ),
      manualIntroduction:
        "No código desse endereço da API, confira quem fez login antes de responder e filtre os dados pela pessoa logada. Exemplo em Next.js:",
      manualCode:
        'const usuario = await pegarUsuarioLogado(request);\nif (!usuario) return Response.json({ erro: "faça login" }, { status: 401 });\nconst dados = await buscarDadosDe(usuario.id);\nreturn Response.json(dados);',
      fixedConfirmation:
        'Ao abrir o endereço sem login, a resposta é "faça login" (erro 401), sem dados de ninguém.',
    };
  },
};

/** Endereços de API do próprio site que entregam dados pessoais sem login. */
export const personalDataApiCheck: Check = {
  id: CHECK_ID,
  title: "Dados pessoais protegidos na API",
  category: "exposure",
  source: "site",
  references: [
    { source: "owasp-top-10", code: "A01:2021" },
    { source: "lgpd", code: "art. 46" },
  ],
  problems: [PROBLEM],
  run: async (context) => {
    const paths = findApiPaths(context.site);
    if (paths.length === 0) return notApplicable("feature-not-found");
    return checkPaths(context, paths);
  },
  describeFix: (finding) => findGuide(GUIDES, finding),
};

async function checkPaths(context: CheckContext, paths: readonly string[]): Promise<CheckOutcome> {
  const findings: Finding[] = [];
  let unfinished: CheckOutcome | undefined;
  // Um endereço por vez, para não pesar no app.
  for (const path of paths) {
    const probe = await probePath(context, path);
    if (probe.status === "unknown") unfinished ??= inconclusive(probe.reason);
    if (probe.status !== "found") continue;
    const fields = findPersonalFields(probe.response.body);
    if (fields.length === 0) continue;
    const evidence = describeEvidence(`campos: ${fields.join(", ")}`);
    findings.push(createFinding(CHECK_ID, PROBLEM, { location: path, evidence }));
  }
  if (findings.length === 0 && unfinished !== undefined) return unfinished;
  return failedWith(findings);
}
