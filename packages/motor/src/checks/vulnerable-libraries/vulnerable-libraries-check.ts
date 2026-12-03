import type { Check, CheckContext } from "../../check/check";
import type { CheckOutcome } from "../../check/check-outcome";
import { failedWith, notApplicable } from "../../check/check-outcome";
import type { CheckProblem, Finding } from "../../finding/finding";
import { createFinding } from "../../finding/finding";
import { describeEvidence } from "../../finding/safe-evidence";
import type { FixGuide, GuideBook } from "../../guide/fix-guide";
import { askAssistant, findGuide } from "../../guide/fix-guide";
import { compareVersions } from "./compare-versions";
import type { KnownLibrary } from "./library-catalog";
import { LIBRARY_CATALOG } from "./library-catalog";

const CHECK_ID = "vulnerable-libraries";

const PROBLEM = {
  id: "vulnerable-library",
  severity: "medium",
  title: "Uma biblioteca do site tem falha de segurança conhecida",
} as const satisfies CheckProblem;

const GUIDES: GuideBook = {
  [PROBLEM.id]: (finding): FixGuide => {
    const library = finding.evidence ?? "uma biblioteca do site";
    return {
      explanation: `O seu site usa ${library}. A falha é pública: qualquer pessoa sabe como explorar, e versões novas já resolvem.`,
      aiInstruction: askAssistant(
        `Meu site usa ${library}. Atualize essa biblioteca para a versão corrigida ou mais nova, em todos os lugares onde ela é carregada, e confira se alguma parte do app depende do comportamento antigo.`,
      ),
      manualIntroduction:
        "Atualize a biblioteca pelo gerenciador de pacotes (ou troque o endereço do arquivo pela versão nova) e teste o site:",
      manualCode: "npm install nome-da-biblioteca@latest",
      fixedConfirmation: "O site carrega a versão corrigida da biblioteca.",
    };
  },
};

/** Bibliotecas visíveis no site em versões com falha pública (CVE). */
export const vulnerableLibrariesCheck: Check = {
  id: CHECK_ID,
  title: "Bibliotecas sem falha conhecida",
  category: "dependencies",
  source: "site",
  references: [{ source: "owasp-top-10", code: "A06:2021" }],
  problems: [PROBLEM],
  run: (context) => Promise.resolve(checkLibraries(context)),
  describeFix: (finding) => findGuide(GUIDES, finding),
};

interface Source {
  readonly location: string;
  readonly text: string;
}

function checkLibraries(context: CheckContext): CheckOutcome {
  const sources: Source[] = [
    ...context.site.resourceUrls.map((url) => ({ location: url, text: url })),
    { location: context.site.url, text: context.site.html },
    ...context.site.scripts.map((script) => ({
      location: script.url,
      text: script.content.slice(0, 4096),
    })),
  ];
  const found = new Map<string, { library: KnownLibrary; version: string; location: string }>();
  for (const source of sources) {
    for (const library of LIBRARY_CATALOG) {
      const version = readVersion(library, source.text);
      if (version !== undefined && !found.has(library.name)) {
        found.set(library.name, { library, version, location: source.location });
      }
    }
  }
  if (found.size === 0) return notApplicable("feature-not-found");
  return failedWith([...found.values()].flatMap((entry) => findingFor(entry)));
}

function readVersion(library: KnownLibrary, text: string): string | undefined {
  for (const pattern of library.versionPatterns) {
    const version = pattern.exec(text)?.[1];
    if (version !== undefined) return version;
  }
  return undefined;
}

/** Confere a versão contra todas as entradas da mesma biblioteca (cada linha tem a sua correção). */
function findingFor(entry: {
  library: KnownLibrary;
  version: string;
  location: string;
}): Finding[] {
  const flaw = LIBRARY_CATALOG.find(
    (library) =>
      library.name === entry.library.name &&
      compareVersions(entry.version, library.affectedFrom ?? "0.0.0") >= 0 &&
      compareVersions(entry.version, library.fixedIn) < 0,
  );
  if (flaw === undefined) return [];
  const evidence = describeEvidence(
    `${flaw.name} ${entry.version}, com a falha ${flaw.advisory} (corrigida na ${flaw.fixedIn})`,
  );
  return [createFinding(CHECK_ID, PROBLEM, { location: entry.location, evidence })];
}
