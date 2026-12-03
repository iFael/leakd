import type { Finding } from "../../finding/finding";
import type { FixGuide, GuideBook } from "../../guide/fix-guide";
import { askAssistant, findGuide } from "../../guide/fix-guide";
import { CODE_LIBRARIES_PROBLEMS as PROBLEMS } from "./code-libraries-problems";

function describeLibraryFix(finding: Finding): FixGuide {
  const library = finding.evidence ?? "uma biblioteca do código";
  const file = finding.location ?? "o arquivo de dependências";
  return {
    explanation: `O seu código usa ${library}, listada em ${file}. A falha é pública: qualquer pessoa pode saber como explorar, e versões novas já resolvem.`,
    aiInstruction: askAssistant(
      `O meu código usa ${library}, listada em ${file}. Atualize essa biblioteca para a versão corrigida mais próxima, atualize o arquivo de dependências e confira se alguma parte do app depende do comportamento antigo.`,
    ),
    manualIntroduction:
      "Atualize a biblioteca pelo gerenciador de pacotes, rode os testes do app e envie a mudança:",
    manualCode: "npm audit fix\n# ou, em Python: pip install --upgrade nome-da-biblioteca",
    fixedConfirmation: "O arquivo de dependências lista a versão corrigida da biblioteca.",
  };
}

const GUIDES: GuideBook = Object.fromEntries(
  Object.values(PROBLEMS).map((problem) => [problem.id, describeLibraryFix]),
);

export function describeCodeLibrariesFix(finding: Finding): FixGuide {
  return findGuide(GUIDES, finding);
}
