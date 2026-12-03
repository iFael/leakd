import type { Check, CheckContext } from "../../check/check";
import type { CheckOutcome, InconclusiveReason } from "../../check/check-outcome";
import { failedWith, inconclusive } from "../../check/check-outcome";
import type { CheckProblem, Finding } from "../../finding/finding";
import { createFinding } from "../../finding/finding";
import type { FixGuide, GuideBook } from "../../guide/fix-guide";
import { askAssistant, findGuide } from "../../guide/fix-guide";
import { toInconclusiveReason } from "../shared/probe-paths";

const CHECK_ID = "cross-site-access";

const PROBLEM = {
  id: "any-site-with-login",
  severity: "high",
  title: "Qualquer site consegue pedir dados ao app em nome de quem está logado",
} as const satisfies CheckProblem;

/** Um site inventado, que nunca existiria de verdade, fazendo o papel de site malicioso. */
export const FOREIGN_ORIGIN = "https://site-de-teste.leakd.invalid";

/** Onde a liberação costuma ficar: a página inicial e a raiz da API. */
const TESTED_PATHS = ["/", "/api/"] as const;

const GUIDES: GuideBook = {
  [PROBLEM.id]: (finding): FixGuide => ({
    explanation: `O endereço ${finding.location ?? "do app"} aceita pedidos de qualquer site e ainda manda junto o login de quem está usando o app. Um site malicioso aberto pela pessoa consegue ler os dados dela no seu app sem que ela perceba.`,
    aiInstruction: askAssistant(
      "Meu servidor responde com Access-Control-Allow-Origin igual à origem de qualquer site que pede, junto com Access-Control-Allow-Credentials: true. Troque isso por uma lista fixa com só os endereços do meu próprio app e nunca devolva a origem recebida sem conferir.",
    ),
    manualIntroduction:
      "Libere só os endereços do seu próprio app. Exemplo em Node.js com o pacote cors:",
    manualCode: 'app.use(cors({\n  origin: ["https://meuapp.com.br"],\n  credentials: true,\n}));',
    fixedConfirmation:
      "Um pedido vindo de outro site não recebe Access-Control-Allow-Origin com o endereço dele.",
  }),
};

/** Liberação de acesso para outros sites (CORS) que aceita qualquer origem junto com o login. */
export const crossSiteAccessCheck: Check = {
  id: CHECK_ID,
  title: "Acesso de outros sites controlado",
  category: "browser-protection",
  source: "site",
  references: [
    { source: "owasp-top-10", code: "A01:2021" },
    { source: "owasp-top-10", code: "A05:2021" },
  ],
  problems: [PROBLEM],
  run: checkCrossSiteAccess,
  describeFix: (finding) => findGuide(GUIDES, finding),
};

async function checkCrossSiteAccess(context: CheckContext): Promise<CheckOutcome> {
  const origin = new URL(context.site.url).origin;
  const findings: Finding[] = [];
  for (const path of TESTED_PATHS) {
    const url = new URL(path, origin).href;
    const answer = await testAddress(context, url);
    // Sem resposta da página inicial não dá para concluir; a raiz da API pode não existir.
    if (answer.status === "unknown" && path === "/") return inconclusive(answer.reason);
    if (answer.status === "open")
      findings.push(createFinding(CHECK_ID, PROBLEM, { location: url }));
  }
  return failedWith(findings);
}

type AddressAnswer =
  | { readonly status: "open" | "closed" }
  | { readonly status: "unknown"; readonly reason: InconclusiveReason };

/** Pede como se fosse outro site (e como uma página sem endereço, "null"), só lendo. */
async function testAddress(context: CheckContext, url: string): Promise<AddressAnswer> {
  for (const foreign of [FOREIGN_ORIGIN, "null"]) {
    const response = await context.web.fetch({ url, headers: { origin: foreign } }, context.signal);
    if (!response.isSuccess) {
      return { status: "unknown", reason: toInconclusiveReason(response.reason) };
    }
    const { headers } = response.value;
    const isAllowed = headers["access-control-allow-origin"]?.trim() === foreign;
    const isWithLogin =
      headers["access-control-allow-credentials"]?.trim().toLowerCase() === "true";
    if (isAllowed && isWithLogin) return { status: "open" };
  }
  return { status: "closed" };
}
