import type { Check, CheckContext } from "../../check/check";
import type { CheckOutcome } from "../../check/check-outcome";
import { failedWith, notApplicable } from "../../check/check-outcome";
import type { CheckProblem } from "../../finding/finding";
import { createFinding } from "../../finding/finding";
import type { FixGuide, GuideBook } from "../../guide/fix-guide";
import { askAssistant, findGuide } from "../../guide/fix-guide";
import { findTags } from "../../html/find-tags";
import { STATIC_SCRIPT_HOSTS } from "./static-script-hosts";

const CHECK_ID = "script-integrity";

const PROBLEM = {
  id: "script-without-integrity",
  severity: "medium",
  title: "Um script de outro site roda sem a trava de integridade",
} as const satisfies CheckProblem;

/** Só os primeiros scripts sem trava viram problema, para a lista não ficar enorme. */
const MAXIMUM_FINDINGS = 5;

const GUIDES: GuideBook = {
  [PROBLEM.id]: (finding): FixGuide => {
    const script = finding.location ?? "um script de outro site";
    return {
      explanation: `O seu site carrega ${script} sem a trava de integridade. Se alguém invadir ou trocar o arquivo nesse outro site, o código trocado roda no seu site, com acesso a tudo o que as pessoas fazem nele.`,
      aiInstruction: askAssistant(
        `Meu site carrega o script ${script} sem o atributo integrity. Adicione os atributos integrity (com o hash sha384 do arquivo dessa versão) e crossorigin="anonymous" nessa etiqueta <script>. Se a biblioteca puder ser instalada pelo gerenciador de pacotes do projeto, prefira isso a carregar de outro site.`,
      ),
      manualIntroduction:
        "Use sempre um endereço com a versão fixa e adicione a trava. O site da biblioteca (como o jsDelivr ou o cdnjs) mostra o valor pronto para copiar:",
      manualCode:
        '<script\n  src="https://cdn.jsdelivr.net/npm/biblioteca@1.2.3/dist/biblioteca.min.js"\n  integrity="sha384-..."\n  crossorigin="anonymous"\n></script>',
      fixedConfirmation: "Toda etiqueta <script> que vem de outro site tem o atributo integrity.",
    };
  },
};

/** Scripts de outros sites sem a trava de integridade (SRI), que impede um script trocado de rodar. */
export const scriptIntegrityCheck: Check = {
  id: CHECK_ID,
  title: "Scripts de outros sites com trava de integridade",
  category: "dependencies",
  source: "site",
  references: [
    { source: "owasp-top-10", code: "A08:2021" },
    { source: "owasp-secure-headers", code: "Subresource Integrity" },
  ],
  problems: [PROBLEM],
  run: (context) => Promise.resolve(checkScriptIntegrity(context)),
  describeFix: (finding) => findGuide(GUIDES, finding),
};

interface StaticScript {
  readonly url: URL;
  readonly integrity: string;
}

function checkScriptIntegrity(context: CheckContext): CheckOutcome {
  const scripts = readStaticScripts(context.site.html, context.site.url);
  if (scripts.length === 0) return notApplicable("feature-not-found");
  return failedWith(
    scripts
      .filter((script) => script.integrity === "")
      .slice(0, MAXIMUM_FINDINGS)
      .map((script) => createFinding(CHECK_ID, PROBLEM, { location: script.url.href })),
  );
}

/** Os scripts da página que vêm dos sites de bibliotecas em arquivo fixo. */
function readStaticScripts(html: string, pageUrl: string): readonly StaticScript[] {
  const scripts: StaticScript[] = [];
  for (const tag of findTags(html, "script")) {
    const source = tag.get("src");
    if (source === undefined || !URL.canParse(source, pageUrl)) continue;
    const url = new URL(source, pageUrl);
    if (!STATIC_SCRIPT_HOSTS.includes(url.hostname)) continue;
    scripts.push({ url, integrity: tag.get("integrity")?.trim() ?? "" });
  }
  return scripts;
}
